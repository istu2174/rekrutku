import type { GenderReq } from "../db-types";

// Vercel functions accept request bodies up to 4.5 MB, so the CV limit sits below that.
export const MAX_CV_BYTES = 4_194_304;
export const CV_TOO_BIG = "Ukuran CV maksimal 4 MB.";

export type ApplicationInput = {
  name: string;
  email: string;
  phone?: string;
  consent: boolean;
  file: { size: number; head: Uint8Array } | null;
  jobOpen: boolean;
  genderReq?: GenderReq;
  gender?: string;
};

export type ValidationResult =
  | { ok: true }
  | { ok: false; field: "name" | "email" | "phone" | "consent" | "file" | "job" | "gender"; message: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^\+?[0-9 ()-]{8,20}$/;
const PDF_MAGIC = [0x25, 0x50, 0x44, 0x46, 0x2d]; // "%PDF-"

function isPdf(head: Uint8Array) {
  return PDF_MAGIC.every((b, i) => head[i] === b);
}

export function validateApplication(input: ApplicationInput): ValidationResult {
  if (!input.jobOpen) return { ok: false, field: "job", message: "Lowongan ini sudah tidak menerima lamaran." };
  if (input.genderReq && input.genderReq !== "semua") {
    if (input.gender !== "perempuan" && input.gender !== "laki-laki")
      return { ok: false, field: "gender", message: "Pilih jenis kelamin kamu." };
    if (input.gender !== input.genderReq)
      return { ok: false, field: "gender", message: `Lowongan ini khusus pelamar ${input.genderReq}.` };
  }
  if (!input.name.trim()) return { ok: false, field: "name", message: "Nama wajib diisi." };
  if (input.name.trim().length > 100) return { ok: false, field: "name", message: "Nama maksimal 100 karakter." };
  if (!EMAIL.test(input.email.trim())) return { ok: false, field: "email", message: "Alamat email belum benar." };
  if (input.phone?.trim() && !PHONE.test(input.phone.trim()))
    return { ok: false, field: "phone", message: "Nomor HP hanya boleh berisi angka." };
  if (!input.file) return { ok: false, field: "file", message: "Unggah CV kamu dalam format PDF." };
  if (input.file.size > MAX_CV_BYTES) return { ok: false, field: "file", message: CV_TOO_BIG };
  if (!isPdf(input.file.head)) return { ok: false, field: "file", message: "CV harus berupa file PDF." };
  if (!input.consent) return { ok: false, field: "consent", message: "Centang persetujuan dulu sebelum mengirim." };
  return { ok: true };
}
