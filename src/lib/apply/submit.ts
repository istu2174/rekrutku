import { validateApplication } from "./validate";
import { jakartaDay } from "../day";
import type { GenderReq, QuotaResult } from "../db-types";

type JobRef = { id: string; company_id: string; status: "open" | "closed"; is_demo: boolean; gender_req: GenderReq };

export type SubmitDeps = {
  findJob: (slug: string) => Promise<JobRef | null>;
  emailTaken: (jobId: string, email: string) => Promise<boolean>;
  quota: (q: { ipHash: string; companyId: string; companyCap: number; globalCap: number; day: string }) => Promise<QuotaResult>;
  upload: (path: string, bytes: Uint8Array) => Promise<{ error: unknown }>;
  remove: (path: string) => Promise<void>;
  insert: (row: Record<string, unknown>) => Promise<{ error: unknown }>;
  newId: () => string;
  newToken: () => string;
  now: () => Date;
};

export type SubmitInput = {
  slug: string;
  name: string;
  email: string;
  phone: string;
  consent: boolean;
  gender?: string; // checked against the job's requirement, never stored
  file: { size: number; bytes: Uint8Array } | null;
  ipHash: string;
  caps: { company: number; demoCompany: number; global: number };
};

export type SubmitResult =
  | { ok: true; candidateId: string; resultToken?: string }
  | { ok: false; status: 400 | 404 | 409 | 429 | 500; field?: string; message: string };

const QUOTA_MESSAGE: Record<Exclude<QuotaResult, "ok">, string> = {
  ip: "Batas lamaran hari ini sudah tercapai, coba lagi besok.",
  company: "Lowongan ini sedang menerima terlalu banyak lamaran hari ini. Coba lagi besok.",
  global: "Layanan sedang penuh hari ini. Coba lagi besok.",
};

// Order matters: nothing that costs quota or storage happens before the cheap checks pass.
export async function submitApplication(deps: SubmitDeps, input: SubmitInput): Promise<SubmitResult> {
  const job = await deps.findJob(input.slug);
  if (!job) return { ok: false, status: 404, message: "Lowongan tidak ditemukan." };

  const email = input.email.trim().toLowerCase();
  const valid = validateApplication({
    name: input.name,
    email,
    phone: input.phone,
    consent: input.consent,
    jobOpen: job.status === "open",
    genderReq: job.gender_req,
    gender: input.gender,
    file: input.file ? { size: input.file.size, head: input.file.bytes.subarray(0, 8) } : null,
  });
  if (!valid.ok) return { ok: false, status: 400, field: valid.field, message: valid.message };

  if (await deps.emailTaken(job.id, email))
    return { ok: false, status: 409, field: "email", message: "Kamu sudah melamar lowongan ini." };

  const quota = await deps.quota({
    ipHash: input.ipHash,
    companyId: job.company_id,
    companyCap: job.is_demo ? input.caps.demoCompany : input.caps.company,
    globalCap: input.caps.global,
    day: jakartaDay(deps.now()),
  });
  if (quota !== "ok") return { ok: false, status: 429, message: QUOTA_MESSAGE[quota] };

  const id = deps.newId();
  const path = `${job.company_id}/${id}.pdf`;
  const up = await deps.upload(path, input.file!.bytes);
  if (up.error) return { ok: false, status: 500, message: "CV gagal diunggah. Coba lagi." };

  const resultToken = job.is_demo ? deps.newToken() : undefined;
  const ins = await deps.insert({
    id,
    job_id: job.id,
    company_id: job.company_id,
    name: input.name.trim(),
    email,
    phone: input.phone.trim() || null,
    cv_path: path,
    ai_status: "analyzing",
    result_token: resultToken ?? null,
  });
  if (ins.error) {
    await deps.remove(path);
    if ((ins.error as { code?: string }).code === "23505")
      return { ok: false, status: 409, field: "email", message: "Kamu sudah melamar lowongan ini." };
    return { ok: false, status: 500, message: "Lamaran gagal disimpan. Coba lagi." };
  }
  return resultToken ? { ok: true, candidateId: id, resultToken } : { ok: true, candidateId: id };
}
