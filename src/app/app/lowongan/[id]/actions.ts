"use server";

import { revalidatePath } from "next/cache";
import { getMyCompany } from "@/lib/company";
import { createAdminClient } from "@/lib/supabase/admin";
import { STAGES, type Stage } from "@/lib/db-types";
import { cvPathOk, deleteRefusal } from "@/lib/candidate-guards";

type Result = { ok: true } | { ok: false; message: string };

// Admin client is used after an explicit ownership check, because demo visitor rows are hidden from RLS.
async function ownedCandidate(id: string) {
  const company = await getMyCompany();
  const db = createAdminClient();
  const { data } = await db.from("candidates").select("id, company_id, job_id, cv_path, is_seed").eq("id", id).maybeSingle();
  if (!data || data.company_id !== company.id) return null;
  return { db, company, c: data };
}

async function notify(db: ReturnType<typeof createAdminClient>, companyId: string, candidateId: string, kind: string) {
  await db.from("candidate_events").insert({ company_id: companyId, candidate_id: candidateId, kind });
}

export async function moveCandidate(id: string, stage: Stage): Promise<Result> {
  if (!STAGES.includes(stage)) return { ok: false, message: "Tahap tidak dikenal." };
  const owned = await ownedCandidate(id);
  if (!owned) return { ok: false, message: "Kandidat tidak ditemukan." };
  const { error } = await owned.db.from("candidates").update({ stage }).eq("id", id);
  if (error) return { ok: false, message: "Gagal memindahkan kandidat." };
  await notify(owned.db, owned.company.id, id, "moved");
  revalidatePath(`/app/lowongan/${owned.c.job_id}`);
  return { ok: true };
}

export async function saveNotes(id: string, notes: string): Promise<Result> {
  const owned = await ownedCandidate(id);
  if (!owned) return { ok: false, message: "Kandidat tidak ditemukan." };
  const { error } = await owned.db.from("candidates").update({ notes: notes.slice(0, 2000) }).eq("id", id);
  return error ? { ok: false, message: "Catatan gagal disimpan." } : { ok: true };
}

export async function deleteCandidate(id: string): Promise<Result> {
  const owned = await ownedCandidate(id);
  if (!owned) return { ok: false, message: "Kandidat tidak ditemukan." };
  const refusal = deleteRefusal(owned.company);
  if (refusal) return { ok: false, message: refusal };
  const { error } = await owned.db.from("candidates").delete().eq("id", id);
  if (error) return { ok: false, message: "Gagal menghapus kandidat." };
  if (cvPathOk(owned.c)) await owned.db.storage.from("cv").remove([owned.c.cv_path]);
  await notify(owned.db, owned.company.id, id, "deleted");
  revalidatePath(`/app/lowongan/${owned.c.job_id}`);
  return { ok: true };
}
