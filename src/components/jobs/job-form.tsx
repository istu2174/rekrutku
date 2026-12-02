"use client";

import { useActionState, useState } from "react";
import { Plus, X } from "lucide-react";
import { Field, inputClass } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { EMPLOYMENT_TYPES, GENDER_REQS, GENDER_REQ_LABEL, type Job } from "@/lib/db-types";
import { saveJob, type JobFormState } from "@/app/app/lowongan/actions";

export function JobForm({ job }: { job?: Job }) {
  const [state, action, pending] = useActionState<JobFormState, FormData>(saveJob, {});
  const [reqs, setReqs] = useState<{ key: number; value: string }[]>(
    (job?.requirements.length ? job.requirements : [""]).map((value, key) => ({ key, value })),
  );
  const e = state.errors ?? {};

  return (
    <form action={action} className="flex max-w-2xl flex-col gap-5" noValidate>
      {job && <input type="hidden" name="id" value={job.id} />}
      <Field label="Judul lowongan" error={e.title}>
        <input name="title" defaultValue={job?.title} className={inputClass} placeholder="Contoh: Admin Gudang" required />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Lokasi" error={e.location}>
          <input name="location" defaultValue={job?.location} className={inputClass} placeholder="Contoh: Palembang" />
        </Field>
        <Field label="Tipe kerja" error={e.employment_type}>
          <select name="employment_type" defaultValue={job?.employment_type ?? "Penuh waktu"} className={inputClass}>
            {EMPLOYMENT_TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </Field>
      </div>
      <Field
        label="Siapa yang boleh melamar"
        error={e.gender_req}
        hint="Pilih khusus perempuan atau laki-laki hanya kalau pekerjaannya memang menuntut itu."
      >
        <select name="gender_req" defaultValue={job?.gender_req ?? "semua"} className={inputClass}>
          {GENDER_REQS.map((g) => (
            <option key={g} value={g}>
              {GENDER_REQ_LABEL[g]}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Deskripsi pekerjaan" error={e.description}>
        <textarea name="description" defaultValue={job?.description} rows={5} className={inputClass} />
      </Field>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1.5 text-sm font-semibold">Syarat</legend>
        <p className="-mt-1 mb-1 text-xs text-dim">AI menilai CV berdasarkan daftar ini. Satu baris, satu syarat.</p>
        {reqs.map((r, i) => (
          <div key={r.key} className="flex gap-2">
            <input
              name="requirements"
              aria-label={`Syarat ${i + 1}`}
              value={r.value}
              onChange={(ev) => setReqs((list) => list.map((x) => (x.key === r.key ? { ...x, value: ev.target.value } : x)))}
              className={inputClass}
              placeholder="Contoh: Minimal 1 tahun pengalaman gudang"
            />
            <button
              type="button"
              aria-label={`Hapus syarat ${i + 1}`}
              disabled={reqs.length === 1}
              onClick={() => setReqs((list) => list.filter((x) => x.key !== r.key))}
              className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-[10px] border-2 border-ink bg-panel disabled:cursor-not-allowed disabled:opacity-40"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
        ))}
        {e.requirements && <p className="text-sm font-medium text-danger">{e.requirements}</p>}
        <button
          type="button"
          onClick={() => setReqs((list) => [...list, { key: Date.now(), value: "" }])}
          disabled={reqs.length >= 15}
          className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 self-start text-sm font-semibold text-cobalt underline-offset-4 hover:underline disabled:opacity-40"
        >
          <Plus className="size-4" aria-hidden="true" /> Tambah syarat
        </button>
      </fieldset>

      {e.form && (
        <p role="alert" className="rounded-lg border-2 border-danger bg-[#ffe4e1] px-3 py-2 text-sm font-medium">
          {e.form}
        </p>
      )}
      <Button type="submit" disabled={pending} className="self-start">
        {pending ? "Menyimpan…" : job ? "Simpan perubahan" : "Buat lowongan"}
      </Button>
    </form>
  );
}
