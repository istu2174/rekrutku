"use client";

import { useDroppable } from "@dnd-kit/core";
import { STAGE_LABEL, type Stage } from "@/lib/db-types";

export function Column({ stage, count, children }: { stage: Stage; count: number; children: React.ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id: stage });
  return (
    <section
      ref={setNodeRef}
      aria-label={`Kolom ${STAGE_LABEL[stage]}`}
      className={`flex w-64 shrink-0 flex-col gap-3 rounded-[12px] border-2 border-dashed p-2 transition-colors md:w-auto md:min-w-0 md:flex-1 ${isOver ? "border-cobalt bg-panel/70" : "border-transparent"}`}
    >
      <h2 className="flex items-center gap-2 px-1 text-sm font-semibold text-dim">
        {STAGE_LABEL[stage]}
        <span className="rounded-md border-2 border-ink bg-panel px-1.5 font-mono text-xs text-ink tabular-nums">{count}</span>
      </h2>
      {children}
      {count === 0 && <p className="rounded-lg border-2 border-dashed border-mist px-3 py-6 text-center text-xs text-dim">Belum ada kandidat</p>}
    </section>
  );
}
