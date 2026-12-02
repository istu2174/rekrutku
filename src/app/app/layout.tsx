import Link from "next/link";
import { BriefcaseBusiness, LogOut } from "lucide-react";
import { getMyCompany } from "@/lib/company";
import { signOut } from "@/app/(auth)/actions";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const company = await getMyCompany();
  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <aside className="flex items-center gap-3 bg-cobalt px-4 py-3 md:w-20 md:flex-col md:px-0 md:py-6">
        <Link
          href="/app"
          aria-label="Rekrutku, ke daftar lowongan"
          className="font-wide grid size-11 place-items-center rounded-[10px] border-2 border-ink bg-lime text-lg font-extrabold text-ink"
        >
          R
        </Link>
        <nav className="flex gap-2 md:mt-6 md:flex-col">
          <Link
            href="/app"
            aria-label="Lowongan"
            className="grid size-11 place-items-center rounded-[10px] bg-lime text-ink transition-transform hover:-translate-y-px"
          >
            <BriefcaseBusiness className="size-5" aria-hidden="true" />
          </Link>
        </nav>
        <form action={signOut} className="ml-auto md:mt-auto md:ml-0">
          <button
            type="submit"
            aria-label="Keluar"
            className="grid size-11 cursor-pointer place-items-center rounded-[10px] bg-cobalt-soft text-white transition-transform hover:-translate-y-px"
          >
            <LogOut className="size-5" aria-hidden="true" />
          </button>
        </form>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex flex-wrap items-center gap-2 border-b-2 border-ink bg-panel px-4 py-3 md:px-8">
          <span className="label-mono">Perusahaan</span>
          <span className="font-semibold">{company.name}</span>
          {company.is_demo && (
            <span className="rounded-full border-2 border-ink bg-lime px-2.5 py-0.5 text-xs font-semibold">
              Akun demo · direset tiap malam
            </span>
          )}
        </header>
        <main className="flex-1 px-4 py-6 md:px-8 md:py-8">{children}</main>
      </div>
    </div>
  );
}
