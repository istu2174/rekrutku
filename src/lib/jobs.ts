import { z } from "zod";
import { EMPLOYMENT_TYPES, GENDER_REQS } from "./db-types";

const JobForm = z.object({
  title: z.string().trim().min(2, "Judul minimal 2 huruf.").max(100, "Judul maksimal 100 huruf."),
  location: z.string().trim().max(80, "Lokasi maksimal 80 huruf.").default(""),
  employment_type: z.enum(EMPLOYMENT_TYPES, { message: "Pilih tipe kerja." }),
  description: z.string().trim().max(4000, "Deskripsi maksimal 4000 huruf.").default(""),
  requirements: z
    .array(z.string().trim().max(200, "Satu syarat maksimal 200 huruf."))
    .transform((rows) => rows.filter(Boolean))
    .pipe(z.array(z.string()).min(1, "Tulis minimal satu syarat.").max(15, "Maksimal 15 syarat.")),
  gender_req: z.enum(GENDER_REQS, { message: "Pilih siapa yang boleh melamar." }),
});

export type JobInput = z.infer<typeof JobForm>;
export type JobFormErrors = Partial<Record<keyof JobInput | "form", string>>;

export function parseJobForm(form: FormData): { ok: true; data: JobInput } | { ok: false; errors: JobFormErrors } {
  const parsed = JobForm.safeParse({
    title: form.get("title") ?? "",
    location: form.get("location") ?? "",
    employment_type: form.get("employment_type") ?? "",
    description: form.get("description") ?? "",
    requirements: form.getAll("requirements").map(String),
    gender_req: form.get("gender_req") || "semua",
  });
  if (parsed.success) return { ok: true, data: parsed.data };
  const errors: JobFormErrors = {};
  for (const issue of parsed.error.issues) {
    const key = issue.path[0] as keyof JobFormErrors;
    errors[key] ??= issue.message;
  }
  return { ok: false, errors };
}

export function summarizeJobs<J extends { id: string }>(
  jobs: J[],
  candidates: { job_id: string; stage: string; score: number | null }[],
) {
  return jobs.map((job) => {
    const mine = candidates.filter((c) => c.job_id === job.id);
    const scores = mine.map((c) => c.score).filter((s): s is number => s !== null);
    return {
      job,
      total: mine.length,
      inBaru: mine.filter((c) => c.stage === "baru").length,
      topScore: scores.length ? Math.max(...scores) : null,
    };
  });
}
