import Link from "next/link";
import { AuthForm } from "../auth-form";
import { signIn } from "../actions";
import { buttonClass } from "@/components/ui/button";

export const metadata = { title: "Masuk · Rekrutku" };

export default async function MasukPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <>
      <h1 className="font-wide text-2xl font-extrabold">Masuk</h1>
      <p className="mt-1 mb-6 text-sm text-dim">Lanjutkan menyaring pelamarmu.</p>
      <AuthForm action={signIn} mode="masuk" initialError={error} />
      <div className="my-6 flex items-center gap-3 text-xs text-dim">
        <span className="h-0.5 flex-1 bg-mist" />
        atau
        <span className="h-0.5 flex-1 bg-mist" />
      </div>
      <form action="/api/demo/masuk" method="post">
        <button type="submit" className={buttonClass("secondary", "w-full")}>
          Coba akun demo
        </button>
      </form>
      <p className="mt-6 text-sm">
        Belum punya akun?{" "}
        <Link href="/daftar" className="font-semibold text-cobalt underline underline-offset-4">
          Daftar gratis
        </Link>
      </p>
    </>
  );
}
