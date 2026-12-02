"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { Column } from "./column";
import { CandidateCard } from "./candidate-card";
import { DetailPanel } from "./detail-panel";
import { useToast } from "@/components/ui/toast";
import { createBrowserClient } from "@/lib/supabase/browser";
import { sortCandidates, type BoardCandidate } from "@/lib/board";
import { effectiveAiStatus } from "@/lib/ai-status";
import { STAGES, STAGE_LABEL, type Stage } from "@/lib/db-types";
import { moveCandidate } from "@/app/app/lowongan/[id]/actions";

export function Board({ companyId, initial }: { companyId: string; initial: BoardCandidate[] }) {
  const router = useRouter();
  const { show } = useToast();
  const [list, setList] = useState(initial);
  const [sortBy, setSortBy] = useState<"score" | "date">("score");
  const [minScore, setMinScore] = useState(0);
  const [openId, setOpenId] = useState<string | null>(null);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => setList(initial), [initial]);

  // Re-evaluate stuck analyses once a minute.
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(t);
  }, []);

  // Events carry ids only; the server re-renders with masked data.
  useEffect(() => {
    const supabase = createBrowserClient();
    const channel = supabase
      .channel(`events-${companyId}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "candidate_events", filter: `company_id=eq.${companyId}` }, () =>
        router.refresh(),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [companyId, router]);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor));

  const visible = useMemo(
    () => sortCandidates(list.filter((c) => (c.score ?? 0) >= minScore || c.score === null), sortBy),
    [list, minScore, sortBy],
  );

  async function move(id: string, stage: Stage) {
    const before = list;
    const current = list.find((c) => c.id === id);
    if (!current || current.stage === stage) return;
    setList((l) => l.map((c) => (c.id === id ? { ...c, stage } : c)));
    const r = await moveCandidate(id, stage);
    if (!r.ok) {
      setList(before);
      show(r.message, "error");
    } else show(`${current.displayName} dipindah ke ${STAGE_LABEL[stage]}`);
  }

  function onDragEnd(e: DragEndEvent) {
    if (e.over) move(String(e.active.id), e.over.id as Stage);
  }

  const open = list.find((c) => c.id === openId) ?? null;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <div role="group" aria-label="Urutkan kandidat" className="inline-flex rounded-[10px] border-2 border-ink bg-panel p-1">
          {(["score", "date"] as const).map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={sortBy === k}
              onClick={() => setSortBy(k)}
              className={`min-h-9 cursor-pointer rounded-md px-3 text-sm font-semibold ${sortBy === k ? "bg-cobalt text-white" : ""}`}
            >
              {k === "score" ? "Skor tertinggi" : "Terbaru"}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-3 text-sm font-semibold">
          Skor minimum
          <input type="range" min={0} max={100} step={5} value={minScore} onChange={(e) => setMinScore(Number(e.target.value))} className="w-36 accent-cobalt" />
          <span className="w-8 font-mono tabular-nums">{minScore}</span>
        </label>
      </div>

      <DndContext sensors={sensors} onDragEnd={onDragEnd}>
        <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-4 md:mx-0 md:px-0">
          {STAGES.map((stage) => {
            const items = visible.filter((c) => c.stage === stage);
            return (
              <Column key={stage} stage={stage} count={items.length}>
                {items.map((c) => (
                  <CandidateCard key={c.id} c={c} status={effectiveAiStatus(c, now)} selected={c.id === openId} onOpen={() => setOpenId(c.id)} />
                ))}
              </Column>
            );
          })}
        </div>
      </DndContext>

      {open && (
        <DetailPanel
          c={open}
          status={effectiveAiStatus(open, now)}
          onClose={() => setOpenId(null)}
          onMove={(s) => move(open.id, s)}
          onDeleted={() => {
            setOpenId(null);
            setList((l) => l.filter((c) => c.id !== open.id));
          }}
          onNotesSaved={(notes) => setList((l) => l.map((c) => (c.id === open.id ? { ...c, notes } : c)))}
        />
      )}
    </div>
  );
}
