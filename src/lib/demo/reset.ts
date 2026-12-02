import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Stage } from "@/lib/db-types";

export type SeedJob = {
  id: string;
  title: string;
  slug: string;
  location: string;
  employment_type: string;
  description: string;
  requirements: string[];
};

export type SeedCandidate = {
  job_id: string;
  name: string;
  email: string;
  phone: string | null;
  cv_path: string;
  stage: Stage;
  age_hours: number;
  score: number;
  summary: string;
  strengths: string[];
  gaps: string[];
  skills: string[];
  years_experience: number | null;
};

export type SeedData = { companyName: string; jobs: SeedJob[]; candidates: SeedCandidate[] };

export type PurgeRow = { id: string; cv_path: string; created_at: string; is_demo: boolean };

export type DemoDb = {
  demoCompanyId(): Promise<string | null>;
  candidatePaths(companyId: string): Promise<string[]>;
  clearCompany(companyId: string): Promise<void>;
  setCompanyName(companyId: string, name: string): Promise<void>;
  insertJobs(rows: Record<string, unknown>[]): Promise<void>;
  insertCandidates(rows: Record<string, unknown>[]): Promise<void>;
  candidatesOlderThan(cutoffIso: string): Promise<PurgeRow[]>;
  deleteCandidates(ids: string[]): Promise<void>;
};

export type CvStorage = { remove(paths: string[]): Promise<void> };

const RETENTION_DAYS = 30;

// Wipes everything visitors did to the demo company, then reinstalls the seed.
export async function resetDemo(db: DemoDb, storage: CvStorage, seed: SeedData, now = new Date()): Promise<boolean> {
  const companyId = await db.demoCompanyId();
  // An empty seed (not generated yet) must not wipe the demo.
  if (!companyId || seed.candidates.length === 0) return false;

  const visitorFiles = (await db.candidatePaths(companyId)).filter((p) => !p.startsWith("seed/"));
  await db.clearCompany(companyId);
  if (visitorFiles.length) await storage.remove(visitorFiles);

  await db.setCompanyName(companyId, seed.companyName);
  await db.insertJobs(seed.jobs.map((j) => ({ ...j, company_id: companyId, status: "open" })));
  await db.insertCandidates(
    seed.candidates.map(({ age_hours, ...c }) => {
      const at = new Date(now.getTime() - age_hours * 3_600_000).toISOString();
      return { ...c, is_seed: true, ai_status: "done", created_at: at, updated_at: at };
    }),
  );
  return true;
}

export async function purgeOldCandidates(db: DemoDb, storage: CvStorage, now = new Date()): Promise<number> {
  const cutoff = new Date(now.getTime() - RETENTION_DAYS * 86_400_000);
  const rows = (await db.candidatesOlderThan(cutoff.toISOString())).filter(
    (r) => !r.is_demo && new Date(r.created_at) < cutoff,
  );
  if (!rows.length) return 0;
  await db.deleteCandidates(rows.map((r) => r.id));
  await storage.remove(rows.map((r) => r.cv_path));
  return rows.length;
}

// Throws on error, so a list query never yields null data.
function check<T>(res: { data: T; error: unknown }): T {
  if (res.error) throw res.error;
  return res.data;
}

export function supabaseDemoDb(db: SupabaseClient): DemoDb {
  return {
    async demoCompanyId() {
      const data = check(await db.from("companies").select("id").eq("is_demo", true).maybeSingle());
      return data?.id ?? null;
    },
    async candidatePaths(companyId) {
      return check(await db.from("candidates").select("cv_path").eq("company_id", companyId))!.map((r) => r.cv_path);
    },
    async clearCompany(companyId) {
      // Deleting jobs cascades to their candidates.
      check(await db.from("jobs").delete().eq("company_id", companyId));
      check(await db.from("candidate_events").delete().eq("company_id", companyId));
    },
    async setCompanyName(companyId, name) {
      check(await db.from("companies").update({ name }).eq("id", companyId));
    },
    async insertJobs(rows) {
      check(await db.from("jobs").insert(rows));
    },
    async insertCandidates(rows) {
      check(await db.from("candidates").insert(rows));
    },
    async candidatesOlderThan(cutoffIso) {
      // shortcut: 500 rows per night, raise if a tenant ever outgrows it.
      const data = check(
        await db
          .from("candidates")
          .select("id, cv_path, created_at, companies!inner(is_demo)")
          .lt("created_at", cutoffIso)
          .eq("companies.is_demo", false)
          .limit(500),
      );
      return data!.map((r) => ({
        id: r.id,
        cv_path: r.cv_path,
        created_at: r.created_at,
        is_demo: (r.companies as unknown as { is_demo: boolean }).is_demo,
      }));
    },
    async deleteCandidates(ids) {
      check(await db.from("candidates").delete().in("id", ids));
    },
  };
}

export function supabaseCvStorage(db: SupabaseClient): CvStorage {
  return {
    async remove(paths) {
      const { error } = await db.storage.from("cv").remove(paths);
      if (error) throw error;
    },
  };
}
