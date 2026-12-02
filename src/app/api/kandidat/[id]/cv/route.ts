import { NextResponse } from "next/server";
import { getMyCompany } from "@/lib/company";
import { createAdminClient } from "@/lib/supabase/admin";
import { cvPathOk } from "@/lib/candidate-guards";

export const dynamic = "force-dynamic";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const company = await getMyCompany();
  const db = createAdminClient();
  const { data: c } = await db.from("candidates").select("id, company_id, cv_path, is_seed").eq("id", id).maybeSingle();
  // Demo visitors' CVs stay private even to the shared demo account.
  if (!c || c.company_id !== company.id || (company.is_demo && !c.is_seed) || !cvPathOk(c))
    return NextResponse.json({ message: "CV tidak tersedia." }, { status: 404 });
  const { data, error } = await db.storage.from("cv").createSignedUrl(c.cv_path, 60);
  if (error || !data) return NextResponse.json({ message: "CV tidak ditemukan." }, { status: 404 });
  return NextResponse.redirect(data.signedUrl, 303);
}
