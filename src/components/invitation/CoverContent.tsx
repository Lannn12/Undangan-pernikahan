import Image from "next/image";
import type { ReactNode } from "react";
import { bride, groom, heroPhoto, weddingDate } from "@/lib/content";

export const COVER_SHELL_CLASSES =
  "fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-ink md:p-6";

export const COVER_FRAME_CLASSES =
  "relative h-full w-full max-w-[430px] overflow-hidden shadow-2xl md:h-[min(92dvh,48rem)] md:max-w-lg md:rounded-[2rem] md:border md:border-creme/25";

type CoverContentProps = {
  /** Nama tamu, atau skeleton selama nama belum tersedia. */
  guestSlot: ReactNode;
  /** Tombol "Buka Undangan", atau skeleton selama belum interaktif. */
  actionSlot: ReactNode;
};

function firstLetter(name: string): string {
  return Array.from(name)[0] ?? "";
}

/**
 * Isi layar pembuka bergaya classic noir (Ken Burns + potret oval + bingkai Art-Deco).
 * Tanpa hook agar dapat dipakai identik oleh fallback server dan CoverOverlay.
 */
export function CoverContent({ guestSlot, actionSlot }: CoverContentProps) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-ink">
      {/* Latar foto Ken Burns dengan lapisan vignette gelap bernuansa cabernet dan ink. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <Image
          src={heroPhoto.src}
          alt=""
          fill
          sizes="(max-width: 767px) 100vw, 512px"
          loading="eager"
          className="cover-ken-burns object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/90 via-cabernet/80 to-ink/95" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgb(247_244_240/0.07)_0%,rgb(44_34_36/0.55)_75%)]" />
      </div>

      {/* Bingkai geometris ganda dan sudut Art-Deco bernuansa creme. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3.5 border border-creme/25 md:rounded-[1.35rem]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-5 border border-creme/12 md:rounded-[1.05rem]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 border-l-2 border-t-2 border-creme/65"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-3.5 top-3.5 h-5 w-5 border-r-2 border-t-2 border-creme/65"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3.5 left-3.5 h-5 w-5 border-b-2 border-l-2 border-creme/65"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3.5 right-3.5 h-5 w-5 border-b-2 border-r-2 border-creme/65"
      />

      <div className="relative h-full w-full overflow-y-auto">
        <div className="flex min-h-full w-full flex-col items-center justify-between gap-5 px-8 py-10 text-center text-creme md:px-12 md:py-12">
          <div
            className="cover-zoom-in flex flex-col items-center"
            style={{ animationDelay: "0.08s" }}
          >
            <div
              aria-hidden="true"
              className="grid h-11 w-11 place-items-center rounded-full border border-creme/45 bg-ink/50 font-display text-sm italic tracking-wider text-canvas"
            >
              {firstLetter(groom.nickname)}&amp;{firstLetter(bride.nickname)}
            </div>
            <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.35em] text-creme">
              The Wedding Of
            </p>
          </div>

          <div
            className="cover-zoom-in relative mx-auto h-48 w-36 shrink-0 rounded-full border border-creme/45 bg-ink/50 p-1.5 shadow-2xl sm:h-56 sm:w-44"
            style={{ animationDelay: "0.32s" }}
          >
            <div className="relative h-full w-full overflow-hidden rounded-full border border-creme/20 bg-cabernet/40">
              <Image
                src={heroPhoto.src}
                alt={heroPhoto.alt}
                fill
                sizes="176px"
                loading="eager"
                fetchPriority="high"
                className="object-cover object-[58%_center]"
              />
            </div>
          </div>

          <div className="cover-fade-up" style={{ animationDelay: "0.58s" }}>
            <h1 className="font-display text-5xl font-medium italic leading-[1.05] text-canvas md:text-6xl">
              {groom.nickname}
              <span aria-hidden="true" className="mx-2 text-3xl not-italic text-winterscape md:text-4xl">
                &amp;
              </span>
              <span className="sr-only"> dan </span>
              {bride.nickname}
            </h1>
            <div aria-hidden="true" className="mx-auto mt-4 flex items-center justify-center gap-3">
              <span className="h-px w-10 bg-creme/40" />
              <span className="h-1.5 w-1.5 rotate-45 bg-foliage" />
              <span className="h-px w-10 bg-creme/40" />
            </div>
            <p className="mt-3 text-xs font-medium uppercase tracking-[0.22em] text-creme">
              {weddingDate.dayLabel}
            </p>
          </div>

          <div className="w-full">
            <div className="cover-fade-up" style={{ animationDelay: "0.85s" }}>
              <p className="text-[11px] uppercase tracking-[0.28em] text-creme/85">Kepada Yth.</p>
              <p className="mt-0.5 text-xs text-creme/85">Bapak/Ibu/Saudara/i</p>
              <div className="mt-2 flex min-h-[3.5rem] items-center justify-center">{guestSlot}</div>
            </div>
            <div
              className="cover-zoom-in mt-3 flex min-h-12 items-center justify-center"
              style={{ animationDelay: "1.1s" }}
            >
              {actionSlot}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
