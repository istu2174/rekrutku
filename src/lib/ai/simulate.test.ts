import { simulateAnalysis } from "./simulate";

const job = { title: "Frontend Developer", description: "", requirements: ["Menguasai React dan TypeScript", "Paham REST API", "Minimal 2 tahun pengalaman Git"] };
const cv = (s: string) => `Rina Kartika. Frontend engineer di Palembang. ${s} Pendidikan S1 Informatika, lulus 2020.`;

test("a CV that meets every requirement scores 95 and lists them as strengths", () => {
  const a = simulateAnalysis(cv("4 tahun membangun aplikasi React dengan TypeScript, REST API, dan Git."), job);
  expect(a.score).toBe(95);
  expect(a.strengths).toEqual(job.requirements);
  expect(a.gaps).toEqual([]);
  expect(a.summary).toBe("3 dari 3 syarat lowongan terlihat di CV.");
});

test("a CV that meets some requirements scores in between and lists the rest as gaps", () => {
  const a = simulateAnalysis(cv("Membuat halaman React dan TypeScript."), job);
  expect(a.score).toBe(52); // 30 + 65 * 1/3
  expect(a.strengths).toEqual(["Menguasai React dan TypeScript"]);
  expect(a.gaps).toEqual(["Paham REST API", "Minimal 2 tahun pengalaman Git"]);
});

test("filler words like minimal, tahun and pengalaman do not count as a match", () => {
  const a = simulateAnalysis(cv("Minimal tahun pengalaman paham menguasai."), job);
  expect(a.strengths).toEqual([]);
  expect(a.score).toBe(30);
});

test("a keyword inside a longer word is not a match", () => {
  const a = simulateAnalysis(cv("Orangnya rapi dan teliti, suka gitar."), { ...job, requirements: ["Paham REST API", "Bisa Git"] });
  expect(a.strengths).toEqual([]);
});

test("an unreadable or empty CV scores 0 and says so", () => {
  const a = simulateAnalysis("   ", job);
  expect(a.score).toBe(0);
  expect(a.summary).toMatch(/tidak terbaca/);
});

test("years of experience is the largest 'N tahun' in the CV, skills are the matched keywords", () => {
  const a = simulateAnalysis(cv("2 tahun di agensi, lalu 4 tahun di startup. React, TypeScript, Git."), job);
  expect(a.years_experience).toBe(4);
  expect(a.skills).toEqual(expect.arrayContaining(["React", "TypeScript", "Git"]));
});

test("a 'Nilai plus: X atau Y' requirement is met when the CV shows one of the options", () => {
  const a = simulateAnalysis(cv("Membangun dashboard dengan Supabase."), { ...job, requirements: ["Nilai plus: pengalaman dengan Supabase atau Firebase"] });
  expect(a.strengths).toEqual(["Nilai plus: pengalaman dengan Supabase atau Firebase"]);
});
