import Link from "next/link";
import { notFound } from "next/navigation";
import { Pencil } from "lucide-react";
import { getMyCompany } from "@/lib/company";
import { getBoard } from "@/lib/board-data";
import { siteUrl } from "@/lib/site-url";
import { Board } from "@/components/board/board";
import { CopyLink } from "@/components/jobs/copy-link";
import { buttonClass } from "@/components/ui/button";
import { setJobStatus } from "../actions";
import { GENDER_REQ_LABEL, type GenderReq } from "@/lib/db-types";

export const dynamic = "force-dynamic";

export default async function JobBoardPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ baru?: string }>;
}) {
  const [{ id }, { baru }] = await Promise.all([params, searchParams]);
  const company = await getMyCompany();
  const board = await getBoard(id, company);
  if (!board) notFound();
  const { job, candidates } = board;
  const url = `${await siteUrl()}/lamar/${job.slug}`;
  const nextStatus = job.status === "open" ? "closed" : "open";

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <div>
        <Link href="/app" className="text-sm font-semibold text-cobalt underline-offset-4 hover:underline">
          ← Semua lowongan
        </Link>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="label-mono">Lowongan</p>
            <h1 className="font-wide text-3xl font-extrabold">{job.title}</h1>
            <p className="mt-1 text-sm text-dim">
              {candidates.length} pelamar · {job.location || "Lokasi belum diisi"} · {job.employment_type}
              {job.gender_req !== "semua" && ` · ${GENDER_REQ_LABEL[job.gender_req as GenderReq]}`}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href={`/app/lowongan/${job.id}/edit`} className={buttonClass("ghost")}>
              <Pencil className="size-4" aria-hidden="true" /> Ubah
            </Link>
            <form action={setJobStatus.bind(null, job.id, nextStatus)}>
              <button type="submit" className={buttonClass(job.status === "open" ? "secondary" : "primary")}>
                {job.status === "open" ? "Tutup lowongan" : "Buka lagi"}
              </button>
            </form>
          </div>
        </div>
      </div>

      <div className={`flex flex-col gap-2 rounded-[12px] border-2 border-ink p-4 ${baru ? "bg-lime" : "bg-panel"}`}>
        <p className="text-sm font-semibold">
          {baru ? "Lowongan dibuat. Bagikan link ini ke calon pelamar:" : job.status === "open" ? "Link lamaran" : "Link lamaran (lowongan sedang ditutup)"}
        </p>
        <CopyLink url={url} />
      </div>

      <Board companyId={company.id} initial={candidates} />
    </div>
  );
}
