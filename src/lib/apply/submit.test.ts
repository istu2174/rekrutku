import { submitApplication, type SubmitDeps } from "./submit";

const pdfBytes = new TextEncoder().encode("%PDF-1.7 isi cv");
const openJob = { id: "job-1", company_id: "co-1", status: "open" as const, is_demo: false, gender_req: "semua" as "semua" | "perempuan" | "laki-laki" };

function deps(over: Partial<SubmitDeps> = {}) {
  const d = {
    findJob: vi.fn(async () => openJob),
    emailTaken: vi.fn(async () => false),
    quota: vi.fn(async () => "ok" as const),
    upload: vi.fn(async () => ({ error: null })),
    remove: vi.fn(async () => {}),
    insert: vi.fn(async () => ({ error: null })),
    newId: () => "cand-1",
    newToken: () => "a".repeat(64),
    now: () => new Date("2026-12-02T03:00:00Z"),
    ...over,
  };
  return d;
}

const input = {
  slug: "frontend-developer-a1b2c3",
  name: "Rina Kartika",
  email: "Rina@Contoh.id",
  phone: "",
  consent: true,
  file: { size: pdfBytes.length, bytes: pdfBytes },
  ipHash: "ip-hash",
  caps: { company: 30, demoCompany: 10, global: 50 },
};

test("an email already used for this job gets 409 and spends no quota", async () => {
  const d = deps({ emailTaken: vi.fn(async () => true) });
  const r = await submitApplication(d, input);
  expect(r).toEqual({ ok: false, status: 409, field: "email", message: "Kamu sudah melamar lowongan ini." });
  expect(d.quota).not.toHaveBeenCalled();
  expect(d.upload).not.toHaveBeenCalled();
});

test("an exhausted IP quota gets 429 before anything is uploaded", async () => {
  const d = deps({ quota: vi.fn(async () => "ip" as const) });
  const r = await submitApplication(d, input);
  expect(r).toMatchObject({ ok: false, status: 429, message: "Batas lamaran hari ini sudah tercapai, coba lagi besok." });
  expect(d.upload).not.toHaveBeenCalled();
});

test("a closed job gets 400 on the job field with no upload", async () => {
  const d = deps({ findJob: vi.fn(async () => ({ ...openJob, status: "closed" as const })) });
  const r = await submitApplication(d, input);
  expect(r).toMatchObject({ ok: false, status: 400, field: "job" });
  expect(d.upload).not.toHaveBeenCalled();
  expect(d.quota).not.toHaveBeenCalled();
});

test("an unknown slug gets 404", async () => {
  const d = deps({ findJob: vi.fn(async () => null) });
  expect(await submitApplication(d, input)).toMatchObject({ ok: false, status: 404 });
});

test("a failed insert removes the uploaded file", async () => {
  const d = deps({ insert: vi.fn(async () => ({ error: { message: "boom" } })) });
  const r = await submitApplication(d, input);
  expect(r).toMatchObject({ ok: false, status: 500 });
  expect(d.upload).toHaveBeenCalledWith("co-1/cand-1.pdf", pdfBytes);
  expect(d.remove).toHaveBeenCalledWith("co-1/cand-1.pdf");
});

test("a duplicate caught by the unique index (race) still answers 409 and cleans up", async () => {
  const d = deps({ insert: vi.fn(async () => ({ error: { code: "23505" } })) });
  const r = await submitApplication(d, input);
  expect(r).toMatchObject({ ok: false, status: 409, field: "email" });
  expect(d.remove).toHaveBeenCalledWith("co-1/cand-1.pdf");
});

test("a demo company application gets a 64-hex result token and the demo cap", async () => {
  const d = deps({ findJob: vi.fn(async () => ({ ...openJob, is_demo: true })) });
  const r = await submitApplication(d, input);
  expect(r).toEqual({ ok: true, candidateId: "cand-1", resultToken: "a".repeat(64) });
  expect(d.quota).toHaveBeenCalledWith({ ipHash: "ip-hash", companyId: "co-1", companyCap: 10, globalCap: 50, day: "2026-12-02" });
});

test("a regular company application has no token, uses cap 30 and stores a normalised email", async () => {
  const d = deps();
  const r = await submitApplication(d, input);
  expect(r).toEqual({ ok: true, candidateId: "cand-1" });
  expect(d.quota).toHaveBeenCalledWith(expect.objectContaining({ companyCap: 30 }));
  expect(d.insert).toHaveBeenCalledWith(
    expect.objectContaining({ id: "cand-1", job_id: "job-1", email: "rina@contoh.id", cv_path: "co-1/cand-1.pdf", ai_status: "analyzing", result_token: null, phone: null }),
  );
});

test("a validation error is returned before any lookup that costs quota", async () => {
  const d = deps();
  const r = await submitApplication(d, { ...input, consent: false });
  expect(r).toMatchObject({ ok: false, status: 400, field: "consent" });
  expect(d.quota).not.toHaveBeenCalled();
});

test("a gender mismatch on a women-only job gets 400 and spends no quota or storage", async () => {
  const d = deps({ findJob: vi.fn(async () => ({ ...openJob, gender_req: "perempuan" as const })) });
  const r = await submitApplication(d, { ...input, gender: "laki-laki" });
  expect(r).toEqual({ ok: false, status: 400, field: "gender", message: "Lowongan ini khusus pelamar perempuan." });
  expect(d.quota).not.toHaveBeenCalled();
  expect(d.upload).not.toHaveBeenCalled();
});

test("the applicant's gender is checked but never stored", async () => {
  const insert = vi.fn(async (_row: Record<string, unknown>) => ({ error: null }));
  const d = deps({ insert, findJob: vi.fn(async () => ({ ...openJob, gender_req: "perempuan" as const })) });
  await submitApplication(d, { ...input, gender: "perempuan" });
  expect(insert).toHaveBeenCalledOnce();
  expect(insert.mock.calls[0][0]).not.toHaveProperty("gender");
});
