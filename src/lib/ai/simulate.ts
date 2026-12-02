import type { Analysis } from "./schema";

// Free stand-in for the AI while the demo runs without API credit (AI_MODE=simulasi):
// a requirement counts as met when at least half of its keywords appear as whole words in the CV.
const FILLER = new Set(
  "minimal maksimal tahun bulan pengalaman paham memahami menguasai mampu bisa dapat memiliki punya terbiasa siap bersedia baik dengan dan atau untuk yang dalam pada dari serta lebih kerja bekerja diutamakan nilai plus".split(" "),
);

function words(text: string): string[] {
  return (text.toLowerCase().match(/[\p{L}\p{N}+#.]+/gu) ?? []).map((w) => w.replace(/\.+$/, "")).filter(Boolean);
}

function keywords(requirement: string): string[] {
  return [...new Set(words(requirement).filter((w) => w.length >= 3 && !FILLER.has(w)))];
}

export function simulateAnalysis(text: string, job: { requirements: string[] }): Analysis {
  const cvWords = new Set(words(text));
  if (cvWords.size < 5)
    return { score: 0, summary: "CV tidak terbaca, mungkin hasil scan atau kosong.", strengths: [], gaps: [], skills: [], years_experience: null };

  const strengths: string[] = [];
  const gaps: string[] = [];
  const skills = new Map<string, string>();
  for (const req of job.requirements) {
    const kws = keywords(req);
    if (!kws.length) continue;
    const hits = kws.filter((k) => cvWords.has(k));
    if (hits.length * 2 >= kws.length) strengths.push(req);
    else gaps.push(req);
    // Keep the requirement's own spelling (React, TypeScript) for the skill chips.
    const spelled = req.split(/[^\p{L}\p{N}+#.]+/u);
    for (const h of hits) skills.set(h, spelled.find((w) => w.toLowerCase().replace(/\.+$/, "") === h) ?? h);
  }

  const total = strengths.length + gaps.length;
  const years = [...text.matchAll(/(\d{1,2})\s*tahun/gi)].map((m) => Number(m[1])).filter((n) => n <= 40);
  return {
    score: total ? Math.round(30 + (65 * strengths.length) / total) : 50,
    summary: `${strengths.length} dari ${total} syarat lowongan terlihat di CV.`,
    strengths,
    gaps,
    skills: [...skills.values()],
    years_experience: years.length ? Math.max(...years) : null,
  };
}
