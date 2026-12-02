import { parseJobForm, summarizeJobs } from "./jobs";

function form(entries: [string, string][]) {
  const f = new FormData();
  for (const [k, v] of entries) f.append(k, v);
  return f;
}

test("parseJobForm keeps non-empty requirement rows in order", () => {
  const r = parseJobForm(
    form([
      ["title", "Admin Gudang"],
      ["location", "Palembang"],
      ["employment_type", "Kontrak"],
      ["description", "Mencatat stok"],
      ["requirements", "Teliti"],
      ["requirements", "  "],
      ["requirements", "Bisa Excel"],
    ]),
  );
  expect(r).toEqual({
    ok: true,
    data: { title: "Admin Gudang", location: "Palembang", employment_type: "Kontrak", description: "Mencatat stok", requirements: ["Teliti", "Bisa Excel"] },
  });
});

test("parseJobForm requires a title and at least one requirement", () => {
  const r = parseJobForm(form([["title", ""], ["employment_type", "Magang"], ["requirements", ""]]));
  expect(r.ok).toBe(false);
  if (!r.ok) {
    expect(r.errors.title).toBeTruthy();
    expect(r.errors.requirements).toBeTruthy();
  }
});

test("parseJobForm rejects an unknown employment type", () => {
  const r = parseJobForm(form([["title", "Kasir"], ["employment_type", "Freelance"], ["requirements", "Ramah"]]));
  expect(r.ok).toBe(false);
});

test("summarizeJobs counts total, Baru and the top score per job", () => {
  const jobs = [{ id: "j1" }, { id: "j2" }];
  const cands = [
    { job_id: "j1", stage: "baru", score: 70 },
    { job_id: "j1", stage: "interview", score: 91 },
    { job_id: "j1", stage: "baru", score: null },
  ] as const;
  expect(summarizeJobs(jobs, [...cands])).toEqual([
    { job: { id: "j1" }, total: 3, inBaru: 2, topScore: 91 },
    { job: { id: "j2" }, total: 0, inBaru: 0, topScore: null },
  ]);
});
