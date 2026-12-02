import { NextResponse } from "next/server";
import { serverEnv } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/admin";
import { purgeOldCandidates, resetDemo, supabaseCvStorage, supabaseDemoDb, type SeedData } from "@/lib/demo/reset";
import seed from "@/lib/demo/seed-results.json";

export const maxDuration = 60;

// Vercel Cron sends `Authorization: Bearer $CRON_SECRET`.
export async function GET(req: Request) {
  if (req.headers.get("authorization") !== `Bearer ${serverEnv().CRON_SECRET}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const admin = createAdminClient();
  const db = supabaseDemoDb(admin);
  const storage = supabaseCvStorage(admin);
  try {
    const reset = await resetDemo(db, storage, seed as SeedData);
    const purged = await purgeOldCandidates(db, storage);
    // The queries above also keep the free Supabase project from pausing.
    return NextResponse.json({ ok: true, reset, purged });
  } catch (e) {
    console.error("cron harian gagal", e);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
