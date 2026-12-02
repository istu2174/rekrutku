"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CountUp } from "@/components/ui/count-up";
import { scoreTone } from "@/components/ui/score-badge";
import { buttonClass } from "@/components/ui/button";

type Result = {
  ai_status: "analyzing" | "done" | "failed";
  ai_error: string | null;
  score: number | null;
  summary: string | null;
  strengths: string[];
  gaps: string[];
  jobTitle: string;
};

const ringColor = { high: "#c6f432", mid: "#86d8ff", low: "#e3e7f5" } as const;

export function ResultView({ token }: { token: string }) {
  const [data, setData] = useState<Result | null>(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    let stop = false;
    let timer: ReturnType<typeof setTimeout>;
    const load = async () => {
      try {
        const res = await fetch(`/api/hasil/${token}`, { cache: "no-store" });
        if (res.status === 404) return setMissing(true);
        const body: Result = await res.json();
        if (stop) return;
        setData(body);
        if (body.ai_status === "analyzing") timer = setTimeout(load, 2000);
      } catch {
        if (!stop) timer = setTimeout(load, 4000);
      }
    };
    load();
    return () => {
      stop = true;
      clearTimeout(timer);
    };
  }, [token]);

  if (missing)
    return (
      <div className="block-box p-6">
        <h1 className="font-wide text-2xl font-extrabold">Hasil tidak ditemukan</h1>
        <p className="mt-2 text-dim">Link ini salah atau datanya sudah dihapus saat reset demo harian.</p>
      </div>
    );

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="label-mono">Hasil analisis AI{data?.jobTitle ? ` · ${data.jobTitle}` : ""}</p>
        <h1 className="font-wide mt-1 text-3xl font-extrabold">
          {data?.ai_status === "done" ? "CV kamu sudah dinilai" : data?.ai_status === "failed" ? "Analisis gagal" : "Sedang membaca CV kamu…"}
        </h1>
        <p className="mt-2 text-sm text-dim">Halaman ini hanya bisa dibuka lewat link ini. Di papan HRD demo, kamu tampil tanpa nama.</p>
      </div>

      <div className="block-box flex flex-col gap-5 p-6" aria-live="polite">
        {!data || data.ai_status === "analyzing" ? (
          <div className="flex items-center gap-4">
            <div className="size-24 shrink-0 animate-pulse rounded-full border-2 border-ink bg-mist" />
            <div className="flex flex-1 flex-col gap-2">
              <div className="h-4 w-3/4 animate-pulse rounded bg-mist" />
              <div className="h-4 w-1/2 animate-pulse rounded bg-mist" />
              <p className="text-sm text-dim">Biasanya selesai dalam 20 sampai 60 detik.</p>
            </div>
          </div>
        ) : data.ai_status === "failed" ? (
          <p>{data.ai_error ?? "AI tidak bisa membaca CV ini."} Untuk mencoba lagi, kirim PDF lain dengan email yang berbeda.</p>
        ) : (
          <>
            <div className="flex items-center gap-5">
              <div
                className="grid size-24 shrink-0 place-items-center rounded-full border-2 border-ink"
                style={{ background: `conic-gradient(#2140ff 0 ${data.score}%, ${ringColor[scoreTone(data.score ?? 0)]} 0)` }}
              >
                <span className="font-wide grid size-[4.5rem] place-items-center rounded-full border-2 border-ink bg-panel text-3xl font-extrabold tabular-nums">
                  <CountUp to={data.score ?? 0} />
                </span>
              </div>
              <p className="text-lg">{data.summary}</p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <List title="Cocok" items={data.strengths} dot="bg-lime" />
              <List title="Kurang" items={data.gaps} dot="bg-sky" />
            </div>
          </>
        )}
      </div>

      <div className="flex flex-wrap gap-3">
        <form action="/api/demo/masuk" method="post">
          <button type="submit" className={buttonClass("primary")}>
            Lihat dari sisi HRD
          </button>
        </form>
        <Link href="/" className={buttonClass("ghost")}>
          Kembali ke beranda
        </Link>
      </div>
    </div>
  );
}

function List({ title, items, dot }: { title: string; items: string[]; dot: string }) {
  return (
    <div>
      <p className="label-mono mb-2">{title}</p>
      <ul className="flex flex-col gap-1.5">
        {items.length === 0 && <li className="text-sm text-dim">Tidak ada.</li>}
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
