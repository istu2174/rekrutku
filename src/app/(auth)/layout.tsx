import Link from "next/link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-4 py-12">
      <Link href="/" className="font-wide mb-8 inline-flex items-center gap-2 self-start text-xl font-extrabold">
        <span className="grid size-9 place-items-center rounded-lg border-2 border-ink bg-lime">R</span>
        Rekrutku
      </Link>
      <div className="block-box p-6 sm:p-8">{children}</div>
    </main>
  );
}
