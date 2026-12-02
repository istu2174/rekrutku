import Link from "next/link";
import { JobForm } from "@/components/jobs/job-form";

export const metadata = { title: "Lowongan baru · Rekrutku" };

export default function NewJobPage() {
  return (
    <div className="mx-auto max-w-5xl">
      <Link href="/app" className="text-sm font-semibold text-cobalt underline-offset-4 hover:underline">
        ← Semua lowongan
      </Link>
      <h1 className="font-wide mt-2 mb-6 text-3xl font-extrabold">Lowongan baru</h1>
      <JobForm />
    </div>
  );
}
