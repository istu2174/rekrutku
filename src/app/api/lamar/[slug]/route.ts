import { NextResponse, after, type NextRequest } from "next/server";
import { randomBytes, randomUUID } from "node:crypto";
import { serverEnv } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/admin";
import { submitApplication } from "@/lib/apply/submit";
import { runAnalysis } from "@/lib/apply/run-analysis";
import { hashIp } from "@/lib/apply/hash-ip";
import { MAX_CV_BYTES } from "@/lib/apply/validate";

// The Claude call runs in after() within this budget. Vercel Hobby with Fluid compute allows
// up to 300 s (check the current limit when deploying); Opus 5.5 at medium effort usually needs 20-60 s.
export const maxDuration = 300;

export async function POST(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const env = serverEnv();
  const db = createAdminClient();

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ ok: false, message: "Data lamaran tidak terbaca." }, { status: 400 });
  }
  const file = form.get("cv");
  const hasFile = file instanceof File && file.size > 0;
  // formData() has already buffered the body; an oversized file is just not copied again.
  const bytes = hasFile && file.size <= MAX_CV_BYTES ? new Uint8Array(await file.arrayBuffer()) : new Uint8Array(8);
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";

  const result = await submitApplication(
    {
      findJob: async (s) => {
        const { data } = await db.from("jobs").select("id, company_id, status, gender_req, companies(is_demo)").eq("slug", s).maybeSingle();
        if (!data) return null;
        const co = data.companies as unknown as { is_demo: boolean } | null;
        return { id: data.id, company_id: data.company_id, status: data.status, gender_req: data.gender_req, is_demo: Boolean(co?.is_demo) };
      },
      emailTaken: async (jobId, email) => {
        const { count } = await db
          .from("candidates")
          .select("id", { count: "exact", head: true })
          .eq("job_id", jobId)
          .eq("email", email); // stored lowercased by submitApplication
        return (count ?? 0) > 0;
      },
      quota: async (q) => {
        const { data, error } = await db.rpc("consume_quota", {
          p_ip_hash: q.ipHash,
          p_company_id: q.companyId,
          p_company_cap: q.companyCap,
          p_global_cap: q.globalCap,
          p_day: q.day,
        });
        return error ? "global" : data;
      },
      upload: (path, b) => db.storage.from("cv").upload(path, b, { contentType: "application/pdf" }),
      remove: async (path) => {
        await db.storage.from("cv").remove([path]);
      },
      insert: async (row) => await db.from("candidates").insert(row),
      newId: () => randomUUID(),
      newToken: () => randomBytes(32).toString("hex"),
      now: () => new Date(),
    },
    {
      slug,
      name: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
      phone: String(form.get("phone") ?? ""),
      consent: form.get("consent") === "on",
      gender: String(form.get("gender") ?? ""),
      file: hasFile ? { size: file.size, bytes } : null,
      ipHash: hashIp(ip, env.IP_HASH_SALT),
      caps: { company: 30, demoCompany: 10, global: env.AI_DAILY_CAP },
    },
  );

  if (!result.ok) return NextResponse.json(result, { status: result.status });
  after(() => runAnalysis(result.candidateId));
  return NextResponse.json({ ok: true, resultToken: result.resultToken ?? null });
}
