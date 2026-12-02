import Link from "next/link";
import { notFound } from "next/navigation";
import { getMyCompany } from "@/lib/company";
import { createServerClient } from "@/lib/supabase/server";
import { JobForm } from "@/components/jobs/job-form";
import type { Job } from "@/lib/db-types";

export const metadata = { title: "Ubah lowongan · Rekrutku" };

export default async function EditJobPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const company = await getMyCompany();
  const supabase = await createServerClient();
  const { data: job } = await supabase.from("jobs").select("*").eq("id", id).eq("company_id", company.id).maybeSingle();
  if (!job) notFound();
  return (
    <div className="mx-auto max-w-5xl">
      <Link href={`/app/lowongan/${id}`} className="text-sm font-semibold text-cobalt underline-offset-4 hover:underline">
        ← Kembali ke papan kandidat
      </Link>
      <h1 className="font-wide mt-2 mb-6 text-3xl font-extrabold">Ubah lowongan</h1>
      <JobForm job={job as Job} />
    </div>
  );
}
