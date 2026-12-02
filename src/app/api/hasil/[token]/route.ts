import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { effectiveAiStatus } from "@/lib/ai-status";

export const dynamic = "force-dynamic";

export async function GET(_: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!/^[0-9a-f]{64}$/.test(token)) return NextResponse.json({ message: "Tidak ditemukan." }, { status: 404 });
  const { data } = await createAdminClient()
    .from("candidates")
    .select("ai_status, ai_error, score, summary, strengths, gaps, created_at, updated_at, jobs(title)")
    .eq("result_token", token)
    .maybeSingle();
  if (!data) return NextResponse.json({ message: "Tidak ditemukan." }, { status: 404 });
  const job = data.jobs as unknown as { title: string } | null;
  return NextResponse.json({
    ai_status: effectiveAiStatus(data, new Date()),
    ai_error: data.ai_error,
    score: data.score,
    summary: data.summary,
    strengths: data.strengths,
    gaps: data.gaps,
    jobTitle: job?.title ?? "",
  });
}
