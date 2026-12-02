"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { X, FileText, RotateCcw, Trash2, Mail, Phone } from "lucide-react";
import { ScoreRing } from "./score-ring";
import { buttonClass } from "@/components/ui/button";
import { inputClass } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { STAGES, STAGE_LABEL, type AiStatus, type Stage } from "@/lib/db-types";
import type { BoardCandidate } from "@/lib/board";
import { deleteCandidate, saveNotes } from "@/app/app/lowongan/[id]/actions";

export function DetailPanel({
  c,
  status,
  onClose,
  onMove,
  onDeleted,
  onNotesSaved,
}: {
  c: BoardCandidate;
  status: AiStatus;
  onClose: () => void;
  onMove: (stage: Stage) => void;
  onDeleted: () => void;
  onNotesSaved: (notes: string) => void;
}) {
  const { show } = useToast();
  const [pending, start] = useTransition();
  const [notes, setNotes] = useState(c.notes);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => setNotes(c.notes), [c.id, c.notes]);

  const reanalyze = () =>
    start(async () => {
      const res = await fetch(`/api/kandidat/${c.id}/analisis`, { method: "POST" });
      if (!res.ok) show((await res.json().catch(() => ({}))).message ?? "Gagal memulai analisis ulang.", "error");
      else show("Analisis ulang dimulai");
    });

  return (
    <aside
      role="dialog"
      aria-modal="false"
      aria-label={`Detail ${c.displayName}`}
      className="fixed inset-0 z-40 flex flex-col overflow-y-auto border-ink bg-panel md:inset-y-0 md:right-0 md:left-auto md:w-[420px] md:border-l-2 md:shadow-[-6px_0_0_#0b1033]"
    >
      <div className="flex items-start justify-between gap-3 border-b-2 border-ink p-5">
        <div className="flex min-w-0 items-center gap-4">
          {status === "done" ? <ScoreRing score={c.score} /> : <span className="size-16 shrink-0 animate-pulse rounded-full border-2 border-ink bg-mist" />}
          <div className="min-w-0">
            <h2 className="font-wide truncate text-lg font-extrabold">{c.displayName}</h2>
            <p className="text-xs text-dim">
              {status === "done" ? "Dianalisis AI" : status === "failed" ? "Analisis gagal" : "Sedang dianalisis…"}
            </p>
          </div>
        </div>
        <button ref={closeRef} type="button" onClick={onClose} aria-label="Tutup detail" className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-[10px] border-2 border-ink">
          <X className="size-5" aria-hidden="true" />
        </button>
      </div>

      <div className="flex flex-col gap-5 p-5">
        {status === "failed" && (
          <div className="rounded-lg border-2 border-danger bg-[#ffe4e1] p-3 text-sm">
            <p>{c.ai_error ?? "AI belum berhasil membaca CV ini."}</p>
            <button type="button" onClick={reanalyze} disabled={pending} className={buttonClass("primary", "mt-3")}>
              <RotateCcw className="size-4" aria-hidden="true" /> Analisis ulang
            </button>
          </div>
        )}

        {status === "done" && (
          <>
            {c.summary && <p>{c.summary}</p>}
            <Points title="Cocok" items={c.strengths} dot="bg-lime" />
            <Points title="Kurang" items={c.gaps} dot="bg-sky" />
            {c.skills.length > 0 && (
              <div>
                <p className="label-mono mb-2">Skill</p>
                <ul className="flex flex-wrap gap-1.5">
                  {c.skills.map((s) => (
                    <li key={s} className="rounded-full border-2 border-ink bg-paper px-2.5 py-0.5 text-xs font-medium">
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {c.years_experience !== null && (
              <p className="text-sm">
                <span className="label-mono mr-2">Pengalaman</span>
                {c.years_experience} tahun
              </p>
            )}
          </>
        )}

        {(c.email || c.phone) && (
          <div className="flex flex-col gap-1.5 text-sm">
            {c.email && (
              <a href={`mailto:${c.email}`} className="inline-flex min-h-11 items-center gap-2 font-medium text-cobalt underline-offset-4 hover:underline">
                <Mail className="size-4" aria-hidden="true" /> {c.email}
              </a>
            )}
            {c.phone && (
              <a href={`tel:${c.phone}`} className="inline-flex min-h-11 items-center gap-2 font-medium text-cobalt underline-offset-4 hover:underline">
                <Phone className="size-4" aria-hidden="true" /> {c.phone}
              </a>
            )}
          </div>
        )}
        {c.canViewCv ? (
          <a href={`/api/kandidat/${c.id}/cv`} target="_blank" rel="noopener" className={buttonClass("secondary", "self-start")}>
            <FileText className="size-4" aria-hidden="true" /> Lihat CV
          </a>
        ) : (
          <p className="rounded-lg border-2 border-ink bg-lime-soft px-3 py-2 text-sm">
            Pelamar dari pengunjung demo. Nama, kontak, dan CV-nya disembunyikan.
          </p>
        )}

        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold">Pindah tahap</span>
          <select value={c.stage} onChange={(e) => onMove(e.target.value as Stage)} className={inputClass}>
            {STAGES.map((s) => (
              <option key={s} value={s}>
                {STAGE_LABEL[s]}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold">Catatan HRD</span>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            onBlur={() =>
              notes !== c.notes &&
              start(async () => {
                const r = await saveNotes(c.id, notes);
                if (r.ok) onNotesSaved(notes);
                show(r.ok ? "Catatan disimpan" : r.message, r.ok ? "ok" : "error");
              })
            }
            rows={4}
            maxLength={2000}
            className={inputClass}
            placeholder="Contoh: jadwalkan interview Senin"
          />
        </label>

        {/* Every demo row is a seed or masked: the shared demo login deletes nothing. */}
        {!c.isSeed && c.canViewCv && (
          <button
            type="button"
            disabled={pending}
            onClick={() => {
              if (!confirm(`Hapus ${c.displayName} beserta CV-nya? Tindakan ini tidak bisa dibatalkan.`)) return;
              start(async () => {
                const r = await deleteCandidate(c.id);
                if (r.ok) {
                  show("Kandidat dihapus");
                  onDeleted();
                } else show(r.message, "error");
              });
            }}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 self-start text-sm font-semibold text-danger underline-offset-4 hover:underline"
          >
            <Trash2 className="size-4" aria-hidden="true" /> Hapus kandidat
          </button>
        )}
      </div>
    </aside>
  );
}

function Points({ title, items, dot }: { title: string; items: string[]; dot: string }) {
  if (!items.length) return null;
  return (
    <div>
      <p className="label-mono mb-2">{title}</p>
      <ul className="flex flex-col gap-1.5">
        {items.map((s) => (
          <li key={s} className="flex gap-2.5 text-sm">
            <span className={`mt-1.5 size-2.5 shrink-0 rounded-sm border-[1.5px] border-ink ${dot}`} aria-hidden="true" />
            {s}
          </li>
        ))}
      </ul>
    </div>
  );
}
