import { NextResponse, after } from "next/server";
import { serverEnv } from "@/lib/env";
import { getMyCompany } from "@/lib/company";
import { createAdminClient } from "@/lib/supabase/admin";
import { runAnalysis } from "@/lib/apply/run-analysis";
import { jakartaDay } from "@/lib/day";
import { canReanalyze } from "@/lib/candidate-guards";

export const maxDuration = 300;

// HR asks for a new analysis after a failure. Counts against the company and global quota, not per IP.
export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const company = await getMyCompany();
  const db = createAdminClient();
  const { data: c } = await db
    .from("candidates")
    .select("id, company_id, ai_status, created_at, updated_at")
    .eq("id", id)
    .maybeSingle();
  if (!c || c.company_id !== company.id) return NextResponse.json({ message: "Kandidat tidak ditemukan." }, { status: 404 });
  if (!canReanalyze(c, new Date()))
    return NextResponse.json({ message: "Analisis ulang hanya untuk analisis yang gagal." }, { status: 409 });

  const { data: quota } = await db.rpc("consume_quota", {
    p_ip_hash: null,
    p_company_id: company.id,
    p_company_cap: company.is_demo ? 10 : 30,
    p_global_cap: serverEnv().AI_DAILY_CAP,
    p_day: jakartaDay(new Date()),
  });
  if (quota !== "ok") return NextResponse.json({ message: "Batas analisis AI hari ini sudah tercapai." }, { status: 429 });

  await db.from("candidates").update({ ai_status: "analyzing", ai_error: null }).eq("id", id);
  await db.from("candidate_events").insert({ company_id: company.id, candidate_id: id, kind: "analyzing" });
  after(() => runAnalysis(id));
  return NextResponse.json({ ok: true }, { status: 202 });
}
