import type { AiStatus, Candidate, Stage } from "./db-types";

export type BoardCandidate = {
  id: string;
  seq: number;
  stage: Stage;
  displayName: string;
  email: string | null;
  phone: string | null;
  canViewCv: boolean;
  isSeed: boolean;
  ai_status: AiStatus;
  ai_error: string | null;
  score: number | null;
  summary: string | null;
  strengths: string[];
  gaps: string[];
  skills: string[];
  years_experience: number | null;
  notes: string;
  created_at: string;
  updated_at: string;
};

// Columns safe to read for masked demo visitors: no name, email, phone, cv_path or token.
export const SAFE_COLUMNS =
  "id, seq, stage, is_seed, ai_status, ai_error, score, summary, strengths, gaps, skills, years_experience, notes, created_at, updated_at";

type Row = Pick<Candidate, "id" | "seq" | "stage" | "is_seed" | "ai_status" | "ai_error" | "score" | "summary" | "strengths" | "gaps" | "skills" | "years_experience" | "notes" | "created_at" | "updated_at"> &
  Partial<Pick<Candidate, "name" | "email" | "phone">>;

export function toBoardCandidate(row: Row, opts: { companyIsDemo: boolean }): BoardCandidate {
  const masked = opts.companyIsDemo && !row.is_seed;
  return {
    id: row.id,
    seq: row.seq,
    stage: row.stage,
    displayName: masked ? `Pelamar #${row.seq}` : (row.name ?? `Pelamar #${row.seq}`),
    email: masked ? null : (row.email ?? null),
    phone: masked ? null : (row.phone ?? null),
    canViewCv: !masked,
    isSeed: row.is_seed,
    ai_status: row.ai_status,
    ai_error: row.ai_error,
    score: row.score,
    summary: row.summary,
    strengths: row.strengths ?? [],
    gaps: row.gaps ?? [],
    skills: row.skills ?? [],
    years_experience: row.years_experience,
    notes: row.notes,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export function sortCandidates<T extends Pick<BoardCandidate, "score" | "created_at">>(list: T[], by: "score" | "date"): T[] {
  return [...list].sort((a, b) => {
    if (by === "date") return b.created_at.localeCompare(a.created_at);
    if (a.score === b.score) return b.created_at.localeCompare(a.created_at);
    if (a.score === null) return 1;
    if (b.score === null) return -1;
    return b.score - a.score;
  });
}
