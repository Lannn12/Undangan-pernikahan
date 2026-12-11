"use client";

import { useNow } from "@/lib/hooks";
import { weddingDate } from "@/lib/content";

const TARGET_TIME = Date.parse(weddingDate.iso);

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

export function Countdown() {
  // null sebelum mount, sehingga HTML server dan client identik saat hydration.
  const now = useNow(1000);

  const remainingMs = now === null ? null : Math.max(0, TARGET_TIME - now);
  const finished = remainingMs === 0;
  const totalSeconds = remainingMs === null ? null : Math.floor(remainingMs / 1000);

  const units: Array<{ label: string; value: string }> = [
    {
      label: "Hari",
      value: totalSeconds === null ? "--" : pad(Math.floor(totalSeconds / 86_400)),
    },
    {
      label: "Jam",
      value: totalSeconds === null ? "--" : pad(Math.floor((totalSeconds % 86_400) / 3_600)),
    },
    {
      label: "Menit",
      value: totalSeconds === null ? "--" : pad(Math.floor((totalSeconds % 3_600) / 60)),
    },
    {
      label: "Detik",
      value: totalSeconds === null ? "--" : pad(totalSeconds % 60),
    },
  ];

  return (
    <div>
      <div
        className="grid grid-cols-4 gap-2.5 sm:gap-3.5"
        aria-label={`Hitung mundur menuju ${weddingDate.dayLabel} pukul 13.00 WITA`}
      >
        {units.map((unit) => (
          <div
            key={unit.label}
            className="rounded-2xl border border-creme bg-canvas/85 px-1 py-3 text-center shadow-sm sm:px-3 sm:py-4"
          >
            <span className="block font-display text-3xl font-semibold tabular-nums leading-none text-cabernet sm:text-4xl">
              {unit.value}
            </span>
            <span className="mt-1.5 block text-[11px] font-semibold uppercase tracking-[0.15em] text-ink/80 sm:text-xs">
              {unit.label}
            </span>
          </div>
        ))}
      </div>
      <p className="mt-3 min-h-5 text-center text-sm font-medium text-ink/80">
        {finished ? "Acara telah dimulai" : "Menuju hari bahagia kami"}
      </p>
    </div>
  );
}
