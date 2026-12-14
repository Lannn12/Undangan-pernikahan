"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ChevronDown } from "lucide-react";
import Image from "next/image";
import { useRef } from "react";
import { Countdown } from "@/components/invitation/Countdown";
import { RevealCard } from "@/components/ui/RevealCard";
import { bride, groom, heroPhoto2 as heroPhoto, weddingDate } from "@/lib/content";

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const photoY = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);
  const photoScale = useTransform(scrollYProgress, [0, 1], [1, 1.07]);
  const cueOpacity = useTransform(scrollYProgress, [0, 0.14], [1, 0]);

  return (
    <section
      ref={sectionRef}
      id="home"
      aria-labelledby="hero-title"
      className="relative scroll-mt-0 bg-canvas"
    >
      <div className="md:mx-auto md:max-w-2xl md:px-10 md:py-16 lg:grid lg:max-w-6xl lg:grid-cols-12 lg:items-center lg:gap-12 lg:py-20 xl:gap-16">
        <div className="md:mx-auto md:w-full md:max-w-md md:rounded-t-[999px] md:border md:border-creme md:bg-canvas md:p-2.5 md:shadow-sm lg:col-span-5 lg:max-w-none">
          <div className="relative aspect-[10/11] w-full overflow-hidden bg-creme/50 md:aspect-[4/5] md:rounded-t-[999px]">
            <motion.div
              className="relative h-full w-full will-change-transform"
              style={reducedMotion ? undefined : { y: photoY, scale: photoScale }}
            >
              <Image
                src={heroPhoto.src}
                alt={heroPhoto.alt}
                fill
                sizes="(max-width: 767px) 100vw, (max-width: 1023px) 448px, 460px"
                loading="eager"
                fetchPriority="high"
                className="object-cover object-[58%_center]"
              />
            </motion.div>
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-canvas via-canvas/70 to-transparent md:hidden"
            />
          </div>
        </div>

        <div className="relative -mt-20 px-5 pb-12 md:mt-10 md:px-0 md:pb-0 lg:col-span-7 lg:mt-0 lg:px-4">
          <RevealCard className="text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cabernet/80">
              The Wedding Of
            </p>
            <h1
              id="hero-title"
              className="mt-2 font-display text-[2.75rem] font-medium italic leading-[1.05] text-cabernet sm:text-6xl md:mt-3 xl:text-7xl"
            >
              {groom.nickname}
              <span aria-hidden="true" className="mx-2 not-italic text-foliage">
                &amp;
              </span>
              <span className="sr-only"> dan </span>
              {bride.nickname}
            </h1>
            <div
              aria-hidden="true"
              className="mx-auto mt-5 hidden items-center justify-center gap-3 md:flex"
            >
              <span className="h-px w-12 bg-winterscape" />
              <span className="h-1.5 w-1.5 rotate-45 bg-foliage" />
              <span className="h-px w-12 bg-winterscape" />
            </div>
            <p className="mt-3 text-sm font-semibold tracking-[0.18em] text-ink md:mt-5">
              {weddingDate.dayLabel}
            </p>
          </RevealCard>

          <RevealCard delay={0.1} className="mx-auto mt-5 max-w-md md:mt-8">
            <Countdown />
          </RevealCard>

          <RevealCard delay={0.2} className="mt-5 md:mt-8">
            <p className="mx-auto max-w-xs text-center text-sm leading-relaxed text-ink/80 md:max-w-md md:text-base">
              Dengan penuh sukacita, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan
              doa restu pada hari bahagia kami.
            </p>
          </RevealCard>

          <motion.div
            aria-hidden="true"
            style={reducedMotion ? undefined : { opacity: cueOpacity }}
            className="mt-5 flex flex-col items-center gap-1 text-cabernet/75 md:hidden"
          >
            <span className="text-[11px] font-semibold uppercase tracking-[0.22em]">
              Gulir untuk melihat detail
            </span>
            <ChevronDown className="h-4 w-4" />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
