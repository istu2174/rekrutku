import type { AiStatus } from "./db-types";
import { effectiveAiStatus } from "./ai-status";

// Defense in depth: only sign or delete the file the apply flow or the seed script wrote for this row.
export function cvPathOk(c: { id: string; company_id: string; is_seed: boolean; cv_path: string }): boolean {
  return c.is_seed ? /^seed\/\d+\.pdf$/.test(c.cv_path) : c.cv_path === `${c.company_id}/${c.id}.pdf`;
}

// Re-analysis is only for a failed (or stuck) run, so nobody can burn the daily AI quota on finished rows.
export function canReanalyze(c: { ai_status: AiStatus; created_at: string; updated_at: string }, now: Date): boolean {
  return effectiveAiStatus(c, now) === "failed";
}

// The demo login is shared, so one visitor must not delete another visitor's application.
export function deleteRefusal(company: { is_demo: boolean }): string | null {
  return company.is_demo ? "Kandidat di akun demo tidak bisa dihapus." : null;
}
