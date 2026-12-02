import { toBoardCandidate, sortCandidates, type BoardCandidate } from "./board";
import type { Candidate } from "./db-types";

const base: Candidate = {
  id: "c1",
  job_id: "j1",
  company_id: "co",
  seq: 7,
  name: "Rina Kartika",
  email: "rina@contoh.id",
  phone: "08123456789",
  cv_path: "co/c1.pdf",
  stage: "baru",
  ai_status: "done",
  ai_error: null,
  score: 92,
  summary: "Cocok.",
  strengths: ["React"],
  gaps: [],
  skills: ["React"],
  years_experience: 3,
  notes: "",
  result_token: "t".repeat(64),
  is_seed: false,
  created_at: "2026-12-02T00:00:00Z",
  updated_at: "2026-12-02T00:00:00Z",
};

test("toBoardCandidate masks a visitor application in the demo company", () => {
  const b = toBoardCandidate(base, { companyIsDemo: true });
  expect(b.displayName).toBe("Pelamar #7");
  expect(b.email).toBeNull();
  expect(b.phone).toBeNull();
  expect(b.canViewCv).toBe(false);
  const json = JSON.stringify(b);
  for (const secret of ["Rina", "rina@contoh.id", "08123456789", "co/c1.pdf", "t".repeat(64)]) expect(json).not.toContain(secret);
});

test("toBoardCandidate shows seed candidates in the demo company in full", () => {
  const b = toBoardCandidate({ ...base, is_seed: true }, { companyIsDemo: true });
  expect(b.displayName).toBe("Rina Kartika");
  expect(b.email).toBe("rina@contoh.id");
  expect(b.canViewCv).toBe(true);
});

test("toBoardCandidate shows a regular company's candidates in full", () => {
  const b = toBoardCandidate(base, { companyIsDemo: false });
  expect(b.displayName).toBe("Rina Kartika");
  expect(b.phone).toBe("08123456789");
  expect(b.canViewCv).toBe(true);
});

test("sortCandidates by score puts the highest first and unscored last", () => {
  const list = [
    { id: "a", score: 50, created_at: "2026-12-01T00:00:00Z" },
    { id: "b", score: null, created_at: "2026-12-03T00:00:00Z" },
    { id: "c", score: 90, created_at: "2026-12-02T00:00:00Z" },
  ] as BoardCandidate[];
  expect(sortCandidates(list, "score").map((c) => c.id)).toEqual(["c", "a", "b"]);
  expect(sortCandidates(list, "date").map((c) => c.id)).toEqual(["b", "c", "a"]);
});

test("sortCandidates does not mutate its input", () => {
  const list = [{ id: "a", score: 1, created_at: "" }, { id: "b", score: 2, created_at: "" }] as BoardCandidate[];
  sortCandidates(list, "score");
  expect(list.map((c) => c.id)).toEqual(["a", "b"]);
});
