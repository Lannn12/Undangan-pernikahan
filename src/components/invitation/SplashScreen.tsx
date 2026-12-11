"use client";

import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { bride, groom, weddingDate } from "@/lib/content";
import { cn } from "@/lib/utils";

/** Jeda singkat setelah garis progres penuh sebelum tirai sambutan memudar. */
const HOLD_MS = 280;
/** Lama tampil bila animasi CSS dimatikan (prefers-reduced-motion). */
const STATIC_VISIBLE_MS = 1400;
/** Batas atas: splash tidak boleh menahan undangan lebih lama dari ini. */
const MAX_VISIBLE_MS = 7000;

const EXIT_TRANSITION = { duration: 0.85, ease: [0.22, 1, 0.36, 1] } as const;

type Spark = {
  top: string;
  left: string;
  size: number;
  delay: string;
  tone: "foliage" | "creme";
};

// Posisi tetap supaya hasil render server dan client identik.
const SPARKS: Spark[] = [
  { top: "-4%", left: "50%", size: 5, delay: "0.4s", tone: "foliage" },
  { top: "16%", left: "96%", size: 4, delay: "1.1s", tone: "creme" },
  { top: "82%", left: "4%", size: 4, delay: "0.8s", tone: "creme" },
  { top: "102%", left: "50%", size: 5, delay: "1.4s", tone: "foliage" },
];

function firstLetter(name: string): string {
  return Array.from(name)[0] ?? "";
}

/**
 * Layar sambutan yang tampil setiap kali undangan dibuka.
 *
 * Animasi masuk memakai CSS murni (lihat kelas `splash-*` di globals.css),
 * sehingga sudah berjalan sejak HTML tiba sebelum hydration.
 */
export function SplashScreen() {
  const [visible, setVisible] = useState(true);
  const progressRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let active = true;
    const timers: number[] = [];

    const dismiss = () => {
      if (active) setVisible(false);
    };
    const dismissAfter = (ms: number) => {
      timers.push(window.setTimeout(dismiss, ms));
    };

    // Mengikuti animasi CSS sebenarnya agar tidak mengulang jeda bila hydration terlambat.
    const animations = progressRef.current?.getAnimations?.() ?? [];

    if (animations.length === 0) {
      dismissAfter(STATIC_VISIBLE_MS);
    } else {
      Promise.all(animations.map((animation) => animation.finished)).then(
        () => dismissAfter(HOLD_MS),
        dismiss,
      );
      dismissAfter(MAX_VISIBLE_MS);
    }

    return () => {
      active = false;
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence initial={false}>
        {visible && (
          <motion.div
            key="splash"
            role="status"
            className={cn(
              "fixed inset-0 z-[80] flex items-center justify-center overflow-hidden bg-cabernet md:p-6",
              !visible && "pointer-events-none",
            )}
            variants={{
              shown: { opacity: 1, y: "0%" },
              hidden: { opacity: 0, y: "-4%", pointerEvents: "none" },
            }}
            animate="shown"
            exit="hidden"
            transition={EXIT_TRANSITION}
          >
            <span className="sr-only">
              Memuat undangan pernikahan {groom.nickname} dan {bride.nickname}
            </span>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgb(247_244_240/0.08)_0%,rgb(97_59_68/0)_68%)]"
            />

            <motion.div
              aria-hidden="true"
              className="relative flex h-full w-full max-w-[430px] flex-col items-center justify-center px-8 text-center text-creme md:h-[min(90dvh,48rem)] md:max-w-lg md:rounded-[2.5rem]"
              variants={{
                shown: { scale: 1, y: 0 },
                hidden: { scale: 1.025, y: -10 },
              }}
              transition={EXIT_TRANSITION}
            >
              <div
                className="splash-arch pointer-events-none absolute inset-x-4 bottom-4 top-4 rounded-t-[999px] border border-creme/25 md:rounded-b-[2rem]"
                style={{ animationDelay: "0.05s" }}
              />
              <div
                className="splash-arch pointer-events-none absolute inset-x-7 bottom-7 top-7 rounded-t-[999px] border border-creme/12 md:rounded-b-[1.5rem]"
                style={{ animationDelay: "0.18s" }}
              />

              <div className="splash-glow pointer-events-none absolute inset-0 m-auto h-80 w-80 rounded-full bg-[radial-gradient(circle,rgb(247_244_240/0.16)_0%,rgb(218_209_197/0.05)_42%,rgb(247_244_240/0)_70%)] md:h-96 md:w-96" />

              <div className="relative h-44 w-44 md:h-52 md:w-52">
                <svg
                  viewBox="0 0 176 176"
                  fill="none"
                  className="absolute inset-0 h-full w-full -rotate-90"
                >
                  <circle
                    cx="88"
                    cy="88"
                    r="85"
                    pathLength={1}
                    strokeWidth="1"
                    className="splash-ring stroke-creme/70"
                    style={{ animationDelay: "0.08s" }}
                  />
                  <circle
                    cx="88"
                    cy="88"
                    r="76"
                    pathLength={1}
                    strokeWidth="0.85"
                    className="splash-ring stroke-winterscape/40"
                    style={{ animationDelay: "0.3s" }}
                  />
                </svg>

                {SPARKS.map((spark) => (
                  <span
                    key={`${spark.top}-${spark.left}`}
                    className={cn(
                      "splash-spark absolute",
                      spark.tone === "foliage" ? "bg-foliage" : "bg-creme/90",
                    )}
                    style={{
                      top: spark.top,
                      left: spark.left,
                      width: spark.size,
                      height: spark.size,
                      animationDelay: spark.delay,
                    }}
                  />
                ))}

                <div className="absolute inset-0 flex items-center justify-center gap-2 font-display text-canvas md:gap-2.5">
                  <span
                    className="splash-rise text-6xl font-medium italic leading-none md:text-7xl"
                    style={{ animationDelay: "0.42s" }}
                  >
                    {firstLetter(groom.nickname)}
                  </span>
                  <span
                    className="splash-fade text-3xl leading-none text-winterscape md:text-4xl"
                    style={{ animationDelay: "0.68s" }}
                  >
                    &amp;
                  </span>
                  <span
                    className="splash-rise text-6xl font-medium italic leading-none md:text-7xl"
                    style={{ animationDelay: "0.55s" }}
                  >
                    {firstLetter(bride.nickname)}
                  </span>
                </div>
              </div>

              <p
                className="splash-rise relative mt-10 text-xs font-semibold uppercase tracking-[0.35em] text-creme"
                style={{ animationDelay: "0.78s" }}
              >
                The Wedding Of
              </p>

              <p
                className="splash-rise relative mt-3 whitespace-nowrap font-display text-4xl font-medium italic leading-tight text-canvas md:text-5xl"
                style={{ animationDelay: "0.95s" }}
              >
                {groom.nickname} &amp; {bride.nickname}
              </p>

              <div
                className="splash-fade relative mt-5 flex items-center justify-center gap-3"
                style={{ animationDelay: "1.15s" }}
              >
                <span className="h-px w-12 bg-creme/40" />
                <span className="h-1.5 w-1.5 rotate-45 bg-foliage" />
                <span className="h-px w-12 bg-creme/40" />
              </div>

              <p
                className="splash-rise relative mt-5 text-xs tracking-[0.28em] text-creme"
                style={{ animationDelay: "1.28s" }}
              >
                {weddingDate.shortLabel}
              </p>

              <span className="splash-fade relative mt-10 block h-[1.5px] w-44 overflow-hidden rounded-full bg-creme/20 md:w-52">
                <span
                  ref={progressRef}
                  className="splash-progress block h-full w-full bg-gradient-to-r from-creme/70 via-canvas to-foliage"
                />
              </span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
