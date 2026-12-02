import { notFound } from "next/navigation";
import { MapPin, Clock, UserRound } from "lucide-react";
import { createAdminClient } from "@/lib/supabase/admin";
import { GENDER_REQ_LABEL, type GenderReq } from "@/lib/db-types";
import { ApplyForm } from "./apply-form";

export const dynamic = "force-dynamic";

async function loadJob(slug: string) {
  const { data } = await createAdminClient()
    .from("jobs")
    .select("title, location, employment_type, description, requirements, gender_req, status, companies(name)")
    .eq("slug", slug)
    .maybeSingle();
  return data;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const job = await loadJob((await params).slug);
  return { title: job ? `Lamar ${job.title} · Rekrutku` : "Lowongan tidak ditemukan · Rekrutku" };
}

export default async function ApplyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const job = await loadJob(slug);
  if (!job) notFound();
  const company = job.companies as unknown as { name: string } | null;

  return (
    <main className="mx-auto grid w-full max-w-5xl gap-8 px-4 py-10 md:grid-cols-[1.1fr_1fr] md:py-16">
      <section>
        <p className="label-mono">{company?.name ?? "Lowongan"}</p>
        <h1 className="font-wide mt-1 text-3xl font-extrabold md:text-4xl">{job.title}</h1>
        <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-dim">
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-4" aria-hidden="true" /> {job.location || "Lokasi fleksibel"}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="size-4" aria-hidden="true" /> {job.employment_type}
          </span>
          {job.gender_req !== "semua" && (
            <span className="inline-flex items-center gap-1">
              <UserRound className="size-4" aria-hidden="true" /> {GENDER_REQ_LABEL[job.gender_req as GenderReq]}
            </span>
          )}
        </p>
        {job.description && <p className="mt-6 whitespace-pre-line">{job.description}</p>}
        <h2 className="font-wide mt-8 text-lg font-extrabold">Syarat</h2>
        <ul className="mt-3 flex flex-col gap-2">
          {(job.requirements as string[]).map((r) => (
            <li key={r} className="flex gap-2.5">
              <span className="mt-2 size-2.5 shrink-0 rounded-sm border-[1.5px] border-ink bg-lime" aria-hidden="true" />
              {r}
            </li>
          ))}
        </ul>
      </section>
      <section className="block-box h-fit p-6">
        {job.status === "open" ? (
          <>
            <h2 className="font-wide text-xl font-extrabold">Kirim lamaran</h2>
            <p className="mt-1 mb-5 text-sm text-dim">Tidak perlu membuat akun. CV kamu dibaca oleh AI untuk membantu HRD menyaring.</p>
            <ApplyForm slug={slug} genderReq={job.gender_req as GenderReq} />
          </>
        ) : (
          <>
            <h2 className="font-wide text-xl font-extrabold">Lowongan sudah ditutup</h2>
            <p className="mt-2 text-dim">Lowongan ini sudah tidak menerima lamaran.</p>
          </>
        )}
      </section>
    </main>
  );
}
