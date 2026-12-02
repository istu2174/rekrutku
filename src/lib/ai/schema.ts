import { z } from "zod";

// Kept to plain types for structured output; limits are applied in normalize().
export const AnalysisSchema = z.object({
  score: z.number().int(),
  summary: z.string(),
  strengths: z.array(z.string()),
  gaps: z.array(z.string()),
  skills: z.array(z.string()),
  years_experience: z.number().nullable(),
});

export type Analysis = z.infer<typeof AnalysisSchema>;

export function normalize(a: Analysis): Analysis {
  return {
    score: Math.min(100, Math.max(0, Math.round(a.score))),
    summary: a.summary.trim(),
    strengths: a.strengths.slice(0, 4),
    gaps: a.gaps.slice(0, 4),
    skills: a.skills.slice(0, 10),
    years_experience: a.years_experience === null ? null : Math.max(0, a.years_experience),
  };
}
