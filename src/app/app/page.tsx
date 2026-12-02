import Link from "next/link";
import { Plus, MapPin } from "lucide-react";
import { getMyCompany } from "@/lib/company";
import { createServerClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { summarizeJobs } from "@/lib/jobs";
import { buttonClass } from "@/components/ui/button";
import { ScoreBadge } from "@/components/ui/score-badge";
import { GENDER_REQ_LABEL, type GenderReq, type Job } from "@/lib/db-types";

export const metadata = { title: "Lowongan · Rekrutku" };

export default async function Dashboard() {
  const company = await getMyCompany();
  const supabase = await createServerClient();
  const { data: jobs } = await supabase.from("jobs").select("*").order("created_at", { ascending: false });
  // Counts only (no personal columns), so demo visitor rows can be included.
  const { data: cands } = await createAdminClient()
    .from("candidates")
    .select("job_id, stage, score")
    .eq("company_id", company.id);
  const rows = summarizeJobs((jobs ?? []) as Job[], cands ?? []);

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label-mono">Lowongan</p>
          <h1 className="font-wide text-3xl font-extrabold">Semua lowongan</h1>
        </div>
        <Link href="/app/lowongan/baru" className={buttonClass("primary")}>
          <Plus className="size-4" aria-hidden="true" /> Buat lowongan
        </Link>
      </div>

      {rows.length === 0 ? (
        <div className="block-box flex flex-col items-start gap-3 p-8">
          <h2 className="font-wide text-xl font-extrabold">Belum ada lowongan</h2>
          <p className="text-dim">Buat lowongan pertama, lalu bagikan link-nya ke calon pelamar.</p>
          <Link href="/app/lowongan/baru" className={buttonClass("secondary")}>
            Buat lowongan pertama
          </Link>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {rows.map(({ job, total, inBaru, topScore }) => (
            <li key={job.id}>
              <Link
                href={`/app/lowongan/${job.id}`}
                className="block-box flex h-full flex-col gap-4 p-5 transition-[transform,box-shadow] duration-150 hover:-translate-x-px hover:-translate-y-0.5 hover:shadow-block-hover"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="font-wide truncate text-lg font-extrabold">{job.title}</h2>
                    <p className="mt-0.5 flex items-center gap-1 text-sm text-dim">
                      <MapPin className="size-3.5" aria-hidden="true" />
                      {job.location || "Lokasi belum diisi"} · {job.employment_type}
                      {job.gender_req !== "semua" && ` · ${GENDER_REQ_LABEL[job.gender_req as GenderReq]}`}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full border-2 border-ink px-2.5 py-0.5 text-xs font-semibold ${job.status === "open" ? "bg-lime" : "bg-mist text-dim"}`}
                  >
                    {job.status === "open" ? "Dibuka" : "Ditutup"}
                  </span>
                </div>
                <div className="mt-auto flex items-center gap-5">
                  <Stat label="Pelamar" value={total} />
                  <Stat label="Baru" value={inBaru} />
                  <div className="ml-auto flex items-center gap-2">
                    <span className="label-mono">Skor tertinggi</span>
                    <ScoreBadge score={topScore} />
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <p className="label-mono">{label}</p>
      <p className="font-wide text-2xl font-extrabold tabular-nums">{value}</p>
    </div>
  );
}
