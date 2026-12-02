import type { AiStatus } from "./db-types";

const STUCK_AFTER_MS = 10 * 60 * 1000;

// A run killed by the function timeout leaves "analyzing" behind; treat it as failed so HR can retry.
export function effectiveAiStatus(
  c: { ai_status: AiStatus; created_at: string; updated_at: string },
  now: Date,
): AiStatus {
  if (c.ai_status !== "analyzing") return c.ai_status;
  const since = Date.parse(c.updated_at ?? c.created_at);
  return now.getTime() - since > STUCK_AFTER_MS ? "failed" : "analyzing";
}
