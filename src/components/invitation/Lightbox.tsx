"use client";

import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef } from "react";
import type { Photo } from "@/lib/content";
import { lockScroll } from "@/lib/utils";

type LightboxProps = {
  photos: Photo[];
  /** Indeks foto yang terbuka, atau null bila tertutup. */
  index: number | null;
  onChange: (index: number) => void;
  onClose: () => void;
};

const CONTROL_CLASSES =
  "grid h-11 w-11 place-items-center rounded-full bg-canvas/15 text-canvas backdrop-blur transition-colors hover:bg-canvas/30 focus-visible:outline-canvas";

const SWIPE_DISTANCE = 60;
const SWIPE_VELOCITY = 500;

export function Lightbox({ photos, index, onChange, onClose }: LightboxProps) {
  return (
    <AnimatePresence>
      {index !== null && photos[index] ? (
        <LightboxPanel
          key="lightbox"
          photos={photos}
          index={index}
          onChange={onChange}
          onClose={onClose}
        />
      ) : null}
    </AnimatePresence>
  );
}

function LightboxPanel({
  photos,
  index,
  onChange,
  onClose,
}: Omit<LightboxProps, "index"> & { index: number }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const total = photos.length;
  const photo = photos[index];

  const goPrevious = useCallback(() => {
    onChange((index - 1 + total) % total);
  }, [index, total, onChange]);

  const goNext = useCallback(() => {
    onChange((index + 1) % total);
  }, [index, total, onChange]);

  useEffect(() => {
    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const release = lockScroll();
    closeRef.current?.focus();

    return () => {
      release();
      previouslyFocused?.focus();
    };
  }, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goPrevious();
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        goNext();
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = Array.from(
        panelRef.current?.querySelectorAll<HTMLButtonElement>("button:not([disabled])") ?? [],
      );
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (event.shiftKey && (active === first || !panelRef.current?.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !panelRef.current?.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [goNext, goPrevious, onClose]);

  function handleDragEnd(_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) {
    if (info.offset.x <= -SWIPE_DISTANCE || info.velocity.x <= -SWIPE_VELOCITY) {
      goNext();
    } else if (info.offset.x >= SWIPE_DISTANCE || info.velocity.x >= SWIPE_VELOCITY) {
      goPrevious();
    }
  }

  return (
    <motion.div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Galeri foto, ${index + 1} dari ${total}`}
      className="fixed inset-0 z-[60] flex flex-col bg-ink/95"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      <div className="flex items-center justify-between px-4 pb-2 pt-[max(1rem,env(safe-area-inset-top))] md:px-8">
        <p className="text-sm font-semibold tabular-nums tracking-widest text-canvas" aria-live="polite">
          {index + 1} / {total}
        </p>
        <button
          ref={closeRef}
          type="button"
          className={CONTROL_CLASSES}
          aria-label="Tutup galeri"
          onClick={onClose}
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div
        className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden px-4 md:px-8"
        onClick={onClose}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={photo.src}
            className="flex max-h-full max-w-full cursor-grab touch-pan-y items-center justify-center active:cursor-grabbing"
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.6}
            onDragEnd={handleDragEnd}
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            onClick={(event) => event.stopPropagation()}
          >
            <Image
              src={photo.src}
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              sizes="100vw"
              draggable={false}
              className="h-auto max-h-[72dvh] w-auto max-w-full select-none rounded-xl object-contain shadow-2xl md:max-h-[80dvh]"
            />
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex items-center justify-center gap-6 px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3 md:px-8">
        <button
          type="button"
          className={CONTROL_CLASSES}
          aria-label="Foto sebelumnya"
          onClick={goPrevious}
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <p className="min-w-0 max-w-[55vw] truncate text-center text-sm text-canvas/90 md:max-w-lg">
          {photo.alt}
        </p>
        <button
          type="button"
          className={CONTROL_CLASSES}
          aria-label="Foto berikutnya"
          onClick={goNext}
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </motion.div>
  );
}
