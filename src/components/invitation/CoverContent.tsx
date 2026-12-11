import type { ReactNode } from "react";
import { bride, groom, weddingDate } from "@/lib/content";

export const COVER_SHELL_CLASSES =
  "fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-cabernet md:p-6";

export const COVER_FRAME_CLASSES =
  "h-full w-full max-w-[430px] shadow-2xl md:h-[min(90dvh,48rem)] md:max-w-lg md:overflow-hidden md:rounded-[2.5rem] md:border md:border-creme/20";

type CoverContentProps = {
  /** Nama tamu, atau skeleton selama nama belum tersedia. */
  guestSlot: ReactNode;
  /** Tombol "Buka Undangan", atau skeleton selama belum interaktif. */
  actionSlot: ReactNode;
};

/**
 * Isi layar pembuka. Tanpa hook, sehingga bisa dipakai oleh fallback server
 * maupun CoverOverlay di client dengan tata letak yang identik.
 */
export function CoverContent({ guestSlot, actionSlot }: CoverContentProps) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-cabernet">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 bottom-4 top-4 rounded-t-[999px] border border-creme/25 md:rounded-b-[2rem]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-7 bottom-7 top-7 rounded-t-[999px] border border-creme/12 md:rounded-b-[1.5rem]"
      />

      <div className="h-full w-full overflow-y-auto">
        <div className="relative flex min-h-full w-full flex-col items-center justify-between gap-6 px-8 pb-10 pt-14 text-center text-creme md:px-12 md:pb-12 md:pt-14">
          <p className="relative mt-6 text-xs font-semibold uppercase tracking-[0.35em] text-creme md:mt-8">
            The Wedding Of
          </p>

          <div className="relative">
            <h1 className="font-display text-6xl font-medium italic leading-[1.05] text-canvas md:text-7xl">
              <span className="block">{groom.nickname}</span>
              <span
                aria-hidden="true"
                className="my-1 block text-4xl not-italic text-winterscape md:text-5xl"
              >
                &amp;
              </span>
              <span className="sr-only">dan</span>
              <span className="block">{bride.nickname}</span>
            </h1>
            <div aria-hidden="true" className="mx-auto mt-6 flex items-center justify-center gap-3">
              <span className="h-px w-12 bg-creme/40" />
              <span className="h-1.5 w-1.5 rotate-45 bg-foliage" />
              <span className="h-px w-12 bg-creme/40" />
            </div>
            <p className="mt-5 text-sm font-medium tracking-[0.18em] text-creme">
              {weddingDate.dayLabel}
            </p>
          </div>

          <div className="relative w-full">
            <p className="text-xs uppercase tracking-[0.25em] text-creme/90">Kepada Yth.</p>
            <p className="mt-1 text-xs text-creme/90">Bapak/Ibu/Saudara/i</p>
            <div className="mt-3 flex min-h-[4.5rem] items-center justify-center">{guestSlot}</div>
            <div className="mt-4 flex min-h-12 items-center justify-center">{actionSlot}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
