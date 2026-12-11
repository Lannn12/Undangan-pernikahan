"use client";

import { motion, useReducedMotion } from "framer-motion";
import { RevealCard } from "@/components/ui/RevealCard";
import { dressCode, openingQuote } from "@/lib/content";

export function DressCodeSection() {
  const reducedMotion = useReducedMotion();

  return (
    <section
      aria-label="Kutipan dan dress code"
      className="relative overflow-hidden bg-ink px-6 py-16 text-center text-creme md:px-10 md:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgb(97_59_68/0.45)_0%,rgb(44_34_36/0)_72%)]"
      />

      <div className="relative mx-auto max-w-4xl" style={{ perspective: "1100px" }}>
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, rotateX: 8, y: 24 }}
          whileInView={{ opacity: 1, rotateX: 0, y: 0 }}
          viewport={{ once: true, margin: "0px 0px -10% 0px" }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="relative border border-creme/20 bg-ink/40 px-6 py-12 md:px-14 md:py-16"
        >
          {/* Siku sudut Art-Deco menyambungkan identitas visual Cover Noir ke isi halaman. */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-2.5 top-2.5 h-5 w-5 border-l-2 border-t-2 border-creme/55"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-2.5 top-2.5 h-5 w-5 border-r-2 border-t-2 border-creme/55"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2.5 left-2.5 h-5 w-5 border-b-2 border-l-2 border-creme/55"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2.5 right-2.5 h-5 w-5 border-b-2 border-r-2 border-creme/55"
          />

          <RevealCard>
            <blockquote className="mx-auto max-w-2xl font-display text-2xl italic leading-relaxed text-canvas md:text-3xl">
              &ldquo;{openingQuote.text}&rdquo;
            </blockquote>
            <p className="mt-4 text-xs font-semibold uppercase tracking-[0.3em] text-creme/90">
              {openingQuote.attribution}
            </p>
          </RevealCard>

          <div aria-hidden="true" className="mx-auto my-10 flex items-center justify-center gap-3">
            <span className="h-px w-16 bg-creme/30" />
            <span className="h-1.5 w-1.5 rotate-45 bg-foliage" />
            <span className="h-px w-16 bg-creme/30" />
          </div>

          <RevealCard delay={0.08}>
            <p className="text-xs font-semibold uppercase tracking-[0.32em] text-creme/90">
              Attire Guide
            </p>
            <h2 className="mt-2 font-display text-4xl font-semibold leading-tight text-canvas md:text-5xl">
              {dressCode.title}
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-creme/90 md:text-base">
              {dressCode.description}
            </p>

            <ul className="mx-auto mt-8 flex max-w-md flex-wrap items-center justify-center gap-6 sm:gap-10">
              {dressCode.colors.map((color) => (
                <li key={color.name} className="flex flex-col items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="h-12 w-12 rounded-full border border-creme/50 shadow-md ring-2 ring-ink ring-offset-2 ring-offset-creme/35 md:h-14 md:w-14"
                    style={{ backgroundColor: color.swatch }}
                  />
                  <span className="text-xs font-semibold uppercase tracking-[0.2em] text-canvas">
                    {color.name}
                  </span>
                </li>
              ))}
            </ul>
          </RevealCard>
        </motion.div>
      </div>
    </section>
  );
}
