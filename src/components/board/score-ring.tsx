import { scoreTone } from "@/components/ui/score-badge";

const fill = { high: "#c6f432", mid: "#86d8ff", low: "#e3e7f5" } as const;

export function ScoreRing({ score, size = 64 }: { score: number | null; size?: number }) {
  const s = score ?? 0;
  return (
    <div
      className="grid shrink-0 place-items-center rounded-full border-2 border-ink"
      style={{ width: size, height: size, background: `conic-gradient(#2140ff 0 ${s}%, ${fill[scoreTone(s)]} 0)` }}
      aria-label={score === null ? "Belum ada skor" : `Skor ${score} dari 100`}
      role="img"
    >
      <span
        className="font-wide grid place-items-center rounded-full border-2 border-ink bg-panel font-extrabold tabular-nums"
        style={{ width: size * 0.74, height: size * 0.74, fontSize: size * 0.3 }}
        aria-hidden="true"
      >
        {score ?? "–"}
      </span>
    </div>
  );
}
