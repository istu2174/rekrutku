// Runs against the real Supabase project in .env.local; skipped when it is not configured.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import { existsSync } from "node:fs";

// @next/env skips .env.local when NODE_ENV=test, so load it directly.
if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const configured = Boolean(url && anonKey && serviceKey);

describe.skipIf(!configured)("row level security", () => {
  const admin = configured ? createClient(url!, serviceKey!, { auth: { persistSession: false } }) : (null as never);
  const run = randomUUID().slice(0, 8);
  const users: string[] = [];
  const companies: string[] = [];
  let userA: SupabaseClient, userDemo: SupabaseClient;
  let candA = "", candB = "", visitorCand = "", seedCand = "";

  async function makeUser(tag: string, isDemo = false) {
    const email = `rls-${tag}-${run}@rekrutku.example`;
    const password = `pw-${randomUUID()}`;
    const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
    if (error) throw error;
    users.push(data.user.id);
    const { data: co, error: coErr } = await admin
      .from("companies")
      .insert({ name: `RLS ${tag}`, owner_id: data.user.id, is_demo: isDemo })
      .select()
      .single();
    if (coErr) throw coErr;
    companies.push(co.id);
    const { data: job, error: jobErr } = await admin
      .from("jobs")
      .insert({ company_id: co.id, title: "Tes", slug: `tes-${tag}-${run}`, description: "d", requirements: ["r"], location: "Palembang", employment_type: "Penuh waktu" })
      .select()
      .single();
    if (jobErr) throw jobErr;
    const client = createClient(url!, anonKey!, { auth: { persistSession: false } });
    const { error: signErr } = await client.auth.signInWithPassword({ email, password });
    if (signErr) throw signErr;
    return { client, company: co.id as string, job: job.id as string };
  }

  async function makeCandidate(company: string, job: string, email: string, isSeed = false) {
    const { data, error } = await admin
      .from("candidates")
      .insert({ company_id: company, job_id: job, name: "Calon", email, cv_path: `${company}/x.pdf`, ai_status: "done", is_seed: isSeed })
      .select()
      .single();
    if (error) throw error;
    return data.id as string;
  }

  beforeAll(async () => {
    const a = await makeUser("a");
    const b = await makeUser("b");
    const demo = await makeUser("demo", true);
    userA = a.client;
    userDemo = demo.client;
    candA = await makeCandidate(a.company, a.job, "a@contoh.id");
    candB = await makeCandidate(b.company, b.job, "b@contoh.id");
    visitorCand = await makeCandidate(demo.company, demo.job, "tamu@contoh.id");
    seedCand = await makeCandidate(demo.company, demo.job, "seed@contoh.id", true);
  });

  afterAll(async () => {
    if (companies.length) await admin.from("companies").delete().in("id", companies);
    for (const id of users) await admin.auth.admin.deleteUser(id);
  });

  test("a company only reads its own candidates", async () => {
    const { data } = await userA.from("candidates").select("id");
    expect(data?.map((r) => r.id)).toEqual([candA]);
  });

  test("a company cannot update another company's candidate", async () => {
    await userA.from("candidates").update({ stage: "diterima" }).eq("id", candB);
    const { data } = await admin.from("candidates").select("stage").eq("id", candB).single();
    expect(data?.stage).toBe("baru");
  });

  test("the demo user cannot read visitor candidates directly, only seed ones", async () => {
    const { data } = await userDemo.from("candidates").select("id");
    expect(data?.map((r) => r.id)).toEqual([seedCand]);
    expect(data?.map((r) => r.id)).not.toContain(visitorCand);
  });

  test("the demo user cannot rewrite cv_path or score on a seed row", async () => {
    await userDemo.from("candidates").update({ cv_path: `${companies[2]}/${visitorCand}.pdf`, score: 100 }).eq("id", seedCand);
    const { data } = await admin.from("candidates").select("cv_path, score").eq("id", seedCand).single();
    expect(data?.cv_path).toBe(`${companies[2]}/x.pdf`);
    expect(data?.score).toBeNull();
  });

  test("a company cannot write its own candidates directly, only through the server", async () => {
    await userA.from("candidates").update({ stage: "diterima" }).eq("id", candA);
    await userA.from("candidates").delete().eq("id", candA);
    const { data } = await admin.from("candidates").select("stage").eq("id", candA).single();
    expect(data?.stage).toBe("baru");
  });

  test("a job owner cannot change a job's slug", async () => {
    const { data: job } = await admin.from("jobs").select("id, slug").eq("company_id", companies[0]).single();
    const { error } = await userA.from("jobs").update({ slug: `ganti-${run}` }).eq("id", job!.id);
    expect(error).not.toBeNull();
    const { data: after } = await admin.from("jobs").select("slug").eq("id", job!.id).single();
    expect(after?.slug).toBe(job!.slug);
  });

  test("anonymous clients cannot insert candidates", async () => {
    const anon = createClient(url!, anonKey!, { auth: { persistSession: false } });
    const { error } = await anon.from("candidates").insert({ company_id: companies[0], job_id: randomUUID(), name: "x", email: "x@x.id", cv_path: "x" });
    expect(error).not.toBeNull();
  });

  test("consume_quota refuses the 4th application from one IP and does not count refusals", async () => {
    const day = "2001-01-01";
    const ip = `ip-${run}`;
    const co = companies[0];
    const results: string[] = [];
    for (let i = 0; i < 4; i++) {
      const { data, error } = await admin.rpc("consume_quota", { p_ip_hash: ip, p_company_id: co, p_company_cap: 30, p_global_cap: 1000, p_day: day });
      if (error) throw error;
      results.push(data as string);
    }
    expect(results).toEqual(["ok", "ok", "ok", "ip"]);
    const { data: usage } = await admin.from("ai_usage").select("count").eq("day", day).eq("company_id", co).single();
    expect(usage?.count).toBe(3);
    await admin.from("ai_usage").delete().eq("day", day);
    await admin.from("rate_limits").delete().eq("day", day);
  });
});
