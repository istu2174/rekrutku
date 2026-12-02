vi.mock("server-only", () => ({}));

import { resetDemo, purgeOldCandidates, type DemoDb, type SeedData } from "./reset";

const DAY = 86_400_000;
const now = new Date("2026-12-02T19:00:00Z");

function seed(): SeedData {
  return {
    companyName: "PT Contoh Maju",
    jobs: [
      { id: "j1", title: "Frontend Developer", slug: "frontend-developer-demo01", location: "Bandung", employment_type: "Penuh waktu", description: "d", requirements: ["React"] },
      { id: "j2", title: "Admin Gudang", slug: "admin-gudang-demo02", location: "Bekasi", employment_type: "Penuh waktu", description: "d", requirements: ["Excel"] },
    ],
    candidates: Array.from({ length: 12 }, (_, i) => ({
      job_id: i < 7 ? "j1" : "j2",
      name: `Kandidat ${i + 1}`,
      email: `k${i + 1}@contoh.example`,
      phone: null,
      cv_path: `seed/${i + 1}.pdf`,
      stage: "baru" as const,
      age_hours: i * 5,
      score: 40 + i * 5,
      summary: "s",
      strengths: ["a"],
      gaps: ["b"],
      skills: ["c"],
      years_experience: 2,
    })),
  };
}

function fakeDb(over: Partial<DemoDb> = {}) {
  const calls = { inserted: [] as Record<string, unknown>[], deletedCompany: "" as string, deletedIds: [] as string[], jobs: [] as unknown[] };
  const db: DemoDb = {
    demoCompanyId: async () => "demo-co",
    candidatePaths: async () => ["seed/1.pdf", "demo-co/abc.pdf", "seed/2.pdf", "demo-co/def.pdf"],
    clearCompany: async (id) => void (calls.deletedCompany = id),
    setCompanyName: async () => {},
    insertJobs: async (rows) => void calls.jobs.push(...rows),
    insertCandidates: async (rows) => void calls.inserted.push(...rows),
    candidatesOlderThan: async () => [],
    deleteCandidates: async (ids) => void calls.deletedIds.push(...ids),
    ...over,
  };
  return { db, calls };
}

function fakeStorage() {
  const removed: string[] = [];
  return { removed, storage: { remove: async (paths: string[]) => void removed.push(...paths) } };
}

describe("resetDemo", () => {
  it("never removes seed files and re-inserts 12 seed candidates", async () => {
    const { db, calls } = fakeDb();
    const { storage, removed } = fakeStorage();
    await resetDemo(db, storage, seed(), now);
    expect(removed).toEqual(["demo-co/abc.pdf", "demo-co/def.pdf"]);
    expect(removed.some((p) => p.startsWith("seed/"))).toBe(false);
    expect(calls.deletedCompany).toBe("demo-co");
    expect(calls.jobs).toHaveLength(2);
    expect(calls.inserted).toHaveLength(12);
    expect(calls.inserted.every((c) => c.is_seed === true && c.ai_status === "done")).toBe(true);
  });

  it("backdates seed candidates by age_hours", async () => {
    const { db, calls } = fakeDb();
    await resetDemo(db, fakeStorage().storage, seed(), now);
    expect(calls.inserted[2].created_at).toBe(new Date(now.getTime() - 10 * 3_600_000).toISOString());
  });

  it("does nothing when there is no demo company", async () => {
    const { db, calls } = fakeDb({ demoCompanyId: async () => null });
    expect(await resetDemo(db, fakeStorage().storage, seed(), now)).toBe(false);
    expect(calls.inserted).toHaveLength(0);
  });
});

describe("purgeOldCandidates", () => {
  it("removes 31-day-old non-demo candidates, keeps 29-day-old and demo ones", async () => {
    const rows = [
      { id: "old", cv_path: "co/old.pdf", created_at: new Date(now.getTime() - 31 * DAY).toISOString(), is_demo: false },
      { id: "young", cv_path: "co/young.pdf", created_at: new Date(now.getTime() - 29 * DAY).toISOString(), is_demo: false },
      { id: "demo", cv_path: "demo-co/x.pdf", created_at: new Date(now.getTime() - 40 * DAY).toISOString(), is_demo: true },
    ];
    const { db, calls } = fakeDb({ candidatesOlderThan: async () => rows });
    const { storage, removed } = fakeStorage();
    const n = await purgeOldCandidates(db, storage, now);
    expect(n).toBe(1);
    expect(calls.deletedIds).toEqual(["old"]);
    expect(removed).toEqual(["co/old.pdf"]);
  });
});
