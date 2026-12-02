import "server-only";
import { createServerClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { toBoardCandidate, SAFE_COLUMNS, type BoardCandidate } from "@/lib/board";
import type { Candidate, Company, Job } from "@/lib/db-types";

export async function getBoard(jobId: string, company: Company): Promise<{ job: Job; candidates: BoardCandidate[] } | null> {
  const supabase = await createServerClient();
  const { data: job } = await supabase.from("jobs").select("*").eq("id", jobId).eq("company_id", company.id).maybeSingle();
  if (!job) return null;

  // RLS returns every own candidate for a regular company, and only seed rows for the demo company.
  const { data: own } = await supabase.from("candidates").select("*").eq("job_id", jobId);
  let rows = (own ?? []) as Partial<Candidate>[];
  if (company.is_demo) {
    const { data: visitors } = await createAdminClient()
      .from("candidates")
      .select(SAFE_COLUMNS)
      .eq("job_id", jobId)
      .eq("company_id", company.id)
      .eq("is_seed", false);
    rows = rows.concat((visitors ?? []) as unknown as Partial<Candidate>[]);
  }
  return {
    job: job as Job,
    candidates: rows.map((r) => toBoardCandidate(r as Candidate, { companyIsDemo: company.is_demo })),
  };
}
