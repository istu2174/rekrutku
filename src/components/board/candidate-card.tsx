"use client";

import { useRef } from "react";
import { useDraggable } from "@dnd-kit/core";
import { scoreTone } from "@/components/ui/score-badge";
import { CountUp } from "@/components/ui/count-up";
import type { BoardCandidate } from "@/lib/board";
import type { AiStatus } from "@/lib/db-types";

const tone = { high: "bg-lime", mid: "bg-sky", low: "bg-mist text-dim" } as const;

export function CandidateCard({
  c,
  status,
  selected,
  onOpen,
}: {
  c: BoardCandidate;
  status: AiStatus;
  selected: boolean;
  onOpen: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: c.id });
  // Animate the score only when it arrives while the board is open.
  const hadScore = useRef(c.score !== null);
  const style = transform ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` } : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.key === "Enter") onOpen();
        listeners?.onKeyDown?.(e);
      }}
      aria-label={`${c.displayName}, ${status === "done" ? `skor ${c.score}` : status === "failed" ? "analisis gagal" : "sedang dianalisis"}. Tekan Enter untuk detail, spasi untuk memindahkan.`}
      className={`block-box flex cursor-grab touch-none items-center gap-3 p-3 transition-[transform,box-shadow] duration-150 select-none hover:-translate-x-px hover:-translate-y-0.5 hover:shadow-block-hover active:cursor-grabbing ${selected ? "bg-lime-soft" : ""} ${isDragging ? "z-20 opacity-90 shadow-block-hover" : ""}`}
    >
      {status === "analyzing" ? (
        <span className="size-10 shrink-0 animate-pulse rounded-lg border-2 border-ink bg-mist" aria-hidden="true" />
      ) : status === "failed" ? (
        <span className="font-wide grid size-10 shrink-0 place-items-center rounded-lg border-2 border-ink bg-[#ffe4e1] text-base font-extrabold" aria-hidden="true">
          !
        </span>
      ) : (
        <span
          className={`font-wide grid size-10 shrink-0 place-items-center rounded-lg border-2 border-ink text-base font-extrabold tabular-nums ${tone[scoreTone(c.score ?? 0)]}`}
          aria-hidden="true"
        >
          {hadScore.current ? c.score : <CountUp to={c.score ?? 0} />}
        </span>
      )}
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold">{c.displayName}</p>
        <p className="truncate text-xs text-dim">
          {status === "analyzing"
            ? "Sedang dianalisis…"
            : status === "failed"
              ? "Analisis gagal"
              : [c.years_experience !== null ? `${c.years_experience} thn` : null, c.skills[0]].filter(Boolean).join(" · ") || "Selesai dianalisis"}
        </p>
      </div>
    </div>
  );
}
