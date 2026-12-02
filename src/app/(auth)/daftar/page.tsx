import Link from "next/link";
import { AuthForm } from "../auth-form";
import { signUp } from "../actions";

export const metadata = { title: "Daftar · Rekrutku" };

export default function DaftarPage() {
  return (
    <>
      <h1 className="font-wide text-2xl font-extrabold">Daftar gratis</h1>
      <p className="mt-1 mb-6 text-sm text-dim">Buat akun perusahaan, lalu pasang lowongan pertamamu.</p>
      <p className="mb-6 rounded-lg border-2 border-ink bg-lime-soft px-3 py-2 text-sm">
        Proyek portofolio, jangan dipakai untuk rekrutmen sungguhan.
      </p>
      <AuthForm action={signUp} mode="daftar" />
      <p className="mt-6 text-sm">
        Sudah punya akun?{" "}
        <Link href="/masuk" className="font-semibold text-cobalt underline underline-offset-4">
          Masuk
        </Link>
      </p>
    </>
  );
}
