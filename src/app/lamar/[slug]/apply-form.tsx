"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { Field, inputClass } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { CV_TOO_BIG, MAX_CV_BYTES } from "@/lib/apply/validate";
import { GENDER_REQ_LABEL, type GenderReq } from "@/lib/db-types";

type Errors = Partial<Record<"name" | "email" | "phone" | "gender" | "file" | "consent" | "job" | "form", string>>;

export function ApplyForm({ slug, genderReq }: { slug: string; genderReq: GenderReq }) {
  const router = useRouter();
  const [errors, setErrors] = useState<Errors>({});
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);

  async function onSubmit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    setPending(true);
    setErrors({});
    try {
      const data = new FormData(ev.currentTarget);
      const cv = data.get("cv");
      // Vercel rejects bodies over 4.5 MB with a bare 413 before our route runs, so check here first.
      if (cv instanceof File && cv.size > MAX_CV_BYTES) {
        setErrors({ file: CV_TOO_BIG });
        return;
      }
      const res = await fetch(`/api/lamar/${slug}`, { method: "POST", body: data });
      if (res.status === 413) {
        setErrors({ file: CV_TOO_BIG });
        return;
      }
      const body = await res.json().catch(() => ({}));
      if (res.ok && body.ok) {
        if (body.resultToken) router.push(`/hasil/${body.resultToken}`);
        else setDone(true);
        return;
      }
      const field = (body.field as keyof Errors) ?? "form";
      setErrors({ [field === "job" ? "form" : field]: body.message ?? "Lamaran gagal dikirim. Coba lagi." });
    } catch {
      setErrors({ form: "Koneksi terputus. Coba kirim lagi." });
    } finally {
      setPending(false);
    }
  }

  if (done) {
    return (
      <div role="status" className="flex flex-col items-start gap-2">
        <CheckCircle2 className="size-8 text-cobalt" aria-hidden="true" />
        <p className="font-wide text-lg font-extrabold">Lamaran terkirim</p>
        <p className="text-dim">HRD akan menghubungi kamu lewat email kalau kamu lolos ke tahap berikutnya.</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
      <Field label="Nama lengkap" error={errors.name}>
        <input name="name" className={inputClass} autoComplete="name" required />
      </Field>
      <Field label="Email" error={errors.email}>
        <input name="email" type="email" className={inputClass} autoComplete="email" required />
      </Field>
      {genderReq !== "semua" && (
        <Field label="Jenis kelamin" error={errors.gender} hint={`Lowongan ini ${GENDER_REQ_LABEL[genderReq].toLowerCase()}. Hanya dicek, tidak disimpan.`}>
          <select name="gender" defaultValue="" className={inputClass} required>
            <option value="" disabled>
              Pilih
            </option>
            <option value="perempuan">Perempuan</option>
            <option value="laki-laki">Laki-laki</option>
          </select>
        </Field>
      )}
      <Field label="Nomor HP (opsional)" error={errors.phone}>
        <input name="phone" type="tel" inputMode="tel" className={inputClass} autoComplete="tel" />
      </Field>
      <Field label="CV (PDF, maksimal 4 MB)" error={errors.file}>
        <input
          name="cv"
          type="file"
          accept="application/pdf,.pdf"
          className={`${inputClass} file:mr-3 file:cursor-pointer file:rounded-md file:border-2 file:border-ink file:bg-lime file:px-3 file:py-1 file:text-sm file:font-semibold`}
          required
        />
      </Field>
      <div className="flex flex-col gap-1.5">
        <label className="flex cursor-pointer items-start gap-2.5 text-sm">
          <input name="consent" type="checkbox" className="mt-0.5 size-5 shrink-0 accent-cobalt" aria-invalid={errors.consent ? true : undefined} />
          <span>
            Saya setuju CV saya diproses oleh AI untuk penilaian lamaran, sesuai{" "}
            <Link href="/privasi" className="font-semibold text-cobalt underline underline-offset-4" target="_blank">
              kebijakan privasi
            </Link>
            .
          </span>
        </label>
        {errors.consent && <p className="text-sm font-medium text-danger">{errors.consent}</p>}
      </div>
      {errors.form && (
        <p role="alert" className="rounded-lg border-2 border-danger bg-[#ffe4e1] px-3 py-2 text-sm font-medium">
          {errors.form}
        </p>
      )}
      <Button type="submit" disabled={pending} className="mt-1 w-full">
        {pending ? "Mengirim…" : "Kirim lamaran"}
      </Button>
    </form>
  );
}
