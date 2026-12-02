import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { analyzeCv } from "@/lib/ai/analyze";

// Runs inside after(): never throws, always leaves the row in done or failed.
export async function runAnalysis(candidateId: string): Promise<void> {
  const db = createAdminClient();
  const fail = async (message: string) => {
    await db.from("candidates").update({ ai_status: "failed", ai_error: message }).eq("id", candidateId);
  };
  try {
    const { data: c } = await db
      .from("candidates")
      .select("id, company_id, cv_path, jobs(title, description, requirements)")
      .eq("id", candidateId)
      .single();
    const job = c?.jobs as unknown as { title: string; description: string; requirements: string[] } | null;
    if (!c || !job) return;

    const file = await db.storage.from("cv").download(c.cv_path);
    if (file.error || !file.data) return await fail("File CV tidak ditemukan.");

    const result = await analyzeCv({ pdf: new Uint8Array(await file.data.arrayBuffer()), job });
    if (result.ok) {
      await db
        .from("candidates")
        .update({ ai_status: "done", ai_error: null, ...result.analysis })
        .eq("id", candidateId);
    } else {
      await fail(result.error);
    }
    await db.from("candidate_events").insert({ company_id: c.company_id, candidate_id: candidateId, kind: "analyzed" });
  } catch {
    await fail("Terjadi kesalahan saat menganalisis CV.");
  }
}
