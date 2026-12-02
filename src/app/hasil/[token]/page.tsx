import { ResultView } from "./result-view";

export const metadata = { title: "Hasil analisis CV · Rekrutku", robots: { index: false } };

export default async function ResultPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-10 md:py-16">
      <ResultView token={token} />
    </main>
  );
}
