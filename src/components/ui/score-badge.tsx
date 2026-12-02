export type ScoreTone = "high" | "mid" | "low";

export function scoreTone(score: number): ScoreTone {
  if (score >= 80) return "high";
  if (score >= 60) return "mid";
  return "low";
}

const toneClass: Record<ScoreTone, string> = {
  high: "bg-lime text-ink",
  mid: "bg-sky text-ink",
  low: "bg-mist text-dim",
};

export function ScoreBadge({ score, size = "sm" }: { score: number | null; size?: "sm" | "lg" }) {
  const dims = size === "lg" ? "size-14 text-xl" : "size-10 text-base";
  const tone = score === null ? "bg-mist text-dim" : toneClass[scoreTone(score)];
  return (
    <span
      className={`${dims} ${tone} font-wide inline-grid shrink-0 place-items-center rounded-lg border-2 border-ink font-extrabold tabular-nums`}
      aria-label={score === null ? "Belum ada skor" : `Skor ${score} dari 100`}
    >
      <span aria-hidden="true">{score === null ? "–" : score}</span>
    </span>
  );
}
