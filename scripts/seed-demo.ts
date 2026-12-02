// Seeds the shared demo account. Paid once: runs the real AI on 12 fictional CVs,
// then reuses src/lib/demo/seed-results.json on later runs.
// Usage: npm run seed:demo
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { loadEnvConfig } from "@next/env";
import { COMPANY_NAME, CVS, JOBS } from "./demo-data";
import { cvPdf } from "./cv-pdf";
import { analyzeCv } from "../src/lib/ai/analyze";
import { createAdminClient } from "../src/lib/supabase/admin";
import { resetDemo, supabaseCvStorage, supabaseDemoDb, type SeedData } from "../src/lib/demo/reset";

loadEnvConfig(process.cwd());
const RESULTS = "src/lib/demo/seed-results.json";

async function main() {
  const env = process.env;
  if (!env.DEMO_EMAIL || !env.DEMO_PASSWORD) throw new Error("Isi DEMO_EMAIL dan DEMO_PASSWORD di .env.local dulu.");
  const admin = createAdminClient();

  // 1. Demo user and company.
  const { data: users, error: listErr } = await admin.auth.admin.listUsers({ perPage: 1000 });
  if (listErr) throw listErr;
  let userId = users.users.find((u) => u.email === env.DEMO_EMAIL)?.id;
  if (!userId) {
    const { data, error } = await admin.auth.admin.createUser({
      email: env.DEMO_EMAIL,
      password: env.DEMO_PASSWORD,
      email_confirm: true,
    });
    if (error) throw error;
    userId = data.user.id;
  }
  const { data: company } = await admin.from("companies").select("id").eq("is_demo", true).maybeSingle();
  if (!company) {
    const { error } = await admin.from("companies").insert({ name: COMPANY_NAME, owner_id: userId, is_demo: true });
    if (error) throw error;
  }

  // 2. Seed CV files (overwritten every run, they are deterministic).
  const pdfs: Uint8Array[] = [];
  for (const [i, cv] of CVS.entries()) {
    const pdf = await cvPdf(cv);
    pdfs.push(pdf);
    const { error } = await admin.storage
      .from("cv")
      .upload(`seed/${i + 1}.pdf`, pdf, { contentType: "application/pdf", upsert: true });
    if (error) throw error;
  }
  console.log(`✓ ${pdfs.length} CV seed diunggah`);

  // 3. AI results: reuse the saved file, otherwise run the real model once.
  let seed: SeedData | null = existsSync(RESULTS) ? JSON.parse(readFileSync(RESULTS, "utf8")) : null;
  if (!seed || seed.candidates.length !== CVS.length) {
    const candidates: SeedData["candidates"] = [];
    for (const [i, cv] of CVS.entries()) {
      const job = JOBS.find((j) => j.id === cv.jobId)!;
      const result = await analyzeCv({ pdf: pdfs[i], job });
      // All or nothing: a partial file would make the next run skip the AI.
      if (!result.ok) throw new Error(`Analisis ${cv.name} gagal: ${result.error}`);
      console.log(`✓ ${cv.name}: ${result.analysis.score}`);
      candidates.push({
        job_id: cv.jobId,
        name: cv.name,
        email: cv.email,
        phone: cv.phone,
        cv_path: `seed/${i + 1}.pdf`,
        stage: cv.stage,
        age_hours: cv.ageHours,
        ...result.analysis,
      });
    }
    seed = { companyName: COMPANY_NAME, jobs: JOBS, candidates };
    writeFileSync(RESULTS, JSON.stringify(seed, null, 2) + "\n");
    console.log(`✓ hasil AI disimpan ke ${RESULTS}`);
  } else {
    console.log("• hasil AI sudah ada, AI tidak dipanggil lagi");
  }

  // 4. Install the seed into the database.
  await resetDemo(supabaseDemoDb(admin), supabaseCvStorage(admin), seed);
  console.log("✓ akun demo siap");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
