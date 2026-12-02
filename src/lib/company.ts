import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";
import type { Company } from "@/lib/db-types";

// One lookup per request; redirects to login when there is no session or company.
export const getMyCompany = cache(async (): Promise<Company> => {
  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/masuk");
  const { data } = await supabase.from("companies").select("*").eq("owner_id", user.id).maybeSingle();
  if (!data) redirect(`/masuk?error=${encodeURIComponent("Data perusahaan tidak ditemukan. Silakan daftar ulang.")}`);
  return data as Company;
});
