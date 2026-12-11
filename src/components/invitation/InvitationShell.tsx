"use client";

import { AnimatePresence, MotionConfig, motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { Music, Pause } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { BottomNav } from "@/components/invitation/BottomNav";
import { CoupleSection } from "@/components/invitation/CoupleSection";
import { CoverOverlay } from "@/components/invitation/CoverOverlay";
import { DressCodeSection } from "@/components/invitation/DressCodeSection";
import { EventCards } from "@/components/invitation/EventCards";
import { GalleryGrid } from "@/components/invitation/GalleryGrid";
import { GiftCard } from "@/components/invitation/GiftCard";
import { HeroSection } from "@/components/invitation/HeroSection";
import { RsvpSection } from "@/components/invitation/RsvpSection";
import { RevealCard } from "@/components/ui/RevealCard";
import { bride, groom, weddingAudio, weddingDate } from "@/lib/content";
import { useTimedFlag } from "@/lib/hooks";
import { lockScroll } from "@/lib/utils";

type InvitationShellProps = {
  /** Nama tamu dari parameter ?to=, sudah dinormalisasi; kosong bila tidak ada. */
  guestName: string;
};

const DEFAULT_GUEST_LABEL = "Tamu Undangan";

export function InvitationShell({ guestName }: InvitationShellProps) {
  const [opened, setOpened] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [showTrackToast, triggerTrackToast] = useTimedFlag(3800);
  const audioRef = useRef<HTMLAudioElement>(null);
  const resumeOnVisibleRef = useRef(false);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 30,
    restDelta: 0.001,
  });

  // Halaman tidak bisa digulir selama cover masih tertutup.
  useEffect(() => {
    if (opened) return;
    return lockScroll();
  }, [opened]);

  // Jeda musik otomatis saat tab disembunyikan agar tidak mengganggu tamu.
  useEffect(() => {
    function handleVisibilityChange() {
      const audio = audioRef.current;
      if (!audio) return;

      if (document.visibilityState === "hidden") {
        if (!audio.paused) {
          resumeOnVisibleRef.current = true;
          audio.pause();
        }
      } else if (resumeOnVisibleRef.current) {
        resumeOnVisibleRef.current = false;
        void audio.play().catch(() => {});
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, []);

  function handleOpen() {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    setOpened(true);
    // Dipanggil langsung di dalam event klik agar tidak diblokir kebijakan autoplay browser.
    void audioRef.current
      ?.play()
      .then(() => triggerTrackToast())
      .catch(() => {});
  }

  function handleToggleAudio() {
    const audio = audioRef.current;
    if (!audio) return;

    resumeOnVisibleRef.current = false;
    if (audio.paused) {
      void audio
        .play()
        .then(() => triggerTrackToast())
        .catch(() => {});
    } else {
      audio.pause();
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <audio
        ref={audioRef}
        src={weddingAudio.src}
        loop
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />

      {opened && (
        <motion.div
          aria-hidden="true"
          style={{ scaleX: reducedMotion ? scrollYProgress : smoothProgress }}
          className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-gradient-to-r from-cabernet via-cabernet to-foliage"
        />
      )}

      <div className="relative min-h-screen w-full overflow-x-clip bg-canvas">
        {/* inert: isi undangan tidak bisa difokus selama cover masih tertutup. */}
        <main inert={!opened} className="pb-28 md:pb-32">
          <HeroSection />
          <DressCodeSection />
          <CoupleSection />
          <EventCards />
          <GalleryGrid />
          <GiftCard />
          <RsvpSection defaultGuestName={guestName} />

          <footer className="bg-cabernet px-6 py-14 text-center text-creme md:px-10 md:py-20">
            <RevealCard className="mx-auto max-w-2xl">
              <p className="mx-auto max-w-xs text-sm leading-relaxed text-creme md:max-w-md md:text-base">
                Merupakan suatu kebahagiaan dan kehormatan bagi kami apabila Bapak/Ibu/Saudara/i
                berkenan hadir dan memberikan doa restu.
              </p>
              <p className="mt-8 text-xs font-semibold uppercase tracking-[0.3em] text-creme">
                Terima Kasih
              </p>
              <p className="mt-3 font-display text-5xl font-medium italic leading-tight text-canvas md:text-6xl">
                {groom.nickname} &amp; {bride.nickname}
              </p>
              <p className="mt-4 text-xs tracking-[0.25em] text-creme">{weddingDate.shortLabel}</p>
            </RevealCard>
          </footer>
        </main>
      </div>

      <div className="pointer-events-none fixed right-4 top-4 z-40 flex items-center gap-2.5 md:right-6 md:top-6">
        <AnimatePresence>
          {opened && playing && showTrackToast && (
            <motion.p
              key="track-toast"
              role="status"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-[13rem] truncate rounded-full border border-creme/30 bg-ink/95 px-3.5 py-2 text-xs font-medium tracking-wide text-canvas shadow-lg sm:max-w-xs"
            >
              {weddingAudio.title}
            </motion.p>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {opened && (
            <motion.button
              key="music-toggle"
              type="button"
              aria-pressed={playing}
              aria-label={playing ? "Jeda musik latar" : "Putar musik latar"}
              title={weddingAudio.title}
              onClick={handleToggleAudio}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              transition={{ duration: 0.35, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto grid h-12 w-12 shrink-0 place-items-center rounded-full border border-white/60 bg-cabernet text-canvas shadow-lg shadow-cabernet/25 transition-colors hover:bg-cabernet/90 active:scale-95"
            >
              {playing ? (
                <Pause className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Music className="h-5 w-5" aria-hidden="true" />
              )}
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      <BottomNav visible={opened} />
      <CoverOverlay
        opened={opened}
        guestName={guestName.length > 0 ? guestName : DEFAULT_GUEST_LABEL}
        onOpen={handleOpen}
      />
    </MotionConfig>
  );
}
