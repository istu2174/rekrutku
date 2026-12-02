"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getMyCompany } from "@/lib/company";
import { createServerClient } from "@/lib/supabase/server";
import { parseJobForm, type JobFormErrors } from "@/lib/jobs";
import { makeSlug } from "@/lib/slug";

export type JobFormState = { errors?: JobFormErrors };

export async function saveJob(_: JobFormState, form: FormData): Promise<JobFormState> {
  const company = await getMyCompany();
  const parsed = parseJobForm(form);
  if (!parsed.ok) return { errors: parsed.errors };
  const supabase = await createServerClient();
  const id = form.get("id");
  if (typeof id === "string" && id) {
    // Slug never changes on edit, so shared links keep working.
    const { error } = await supabase.from("jobs").update(parsed.data).eq("id", id).eq("company_id", company.id);
    if (error) return { errors: { form: "Gagal menyimpan perubahan." } };
    revalidatePath(`/app/lowongan/${id}`);
    redirect(`/app/lowongan/${id}`);
  }
  const { data, error } = await supabase
    .from("jobs")
    .insert({ ...parsed.data, company_id: company.id, slug: makeSlug(parsed.data.title) })
    .select("id")
    .single();
  if (error || !data) return { errors: { form: "Gagal membuat lowongan." } };
  revalidatePath("/app");
  redirect(`/app/lowongan/${data.id}?baru=1`);
}

export async function setJobStatus(id: string, status: "open" | "closed") {
  const company = await getMyCompany();
  const supabase = await createServerClient();
  await supabase.from("jobs").update({ status }).eq("id", id).eq("company_id", company.id);
  revalidatePath(`/app/lowongan/${id}`);
  revalidatePath("/app");
}
