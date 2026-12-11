"use client";

import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import type { PointerEvent, ReactNode } from "react";
import { cn } from "@/lib/utils";

type TiltCardProps = {
  children: ReactNode;
  className?: string;
  /** Nada kilau spotlight yang mengikuti kursor: light untuk kartu gelap, dark untuk kartu terang. */
  spotlightTone?: "light" | "dark";
};

const SPRING = { stiffness: 260, damping: 24, mass: 0.6 } as const;

export function TiltCard({ children, className, spotlightTone = "dark" }: TiltCardProps) {
  const reducedMotion = useReducedMotion();
  const pointerX = useMotionValue(0.5);
  const pointerY = useMotionValue(0.5);
  const spotOpacity = useMotionValue(0);

  const smoothX = useSpring(pointerX, SPRING);
  const smoothY = useSpring(pointerY, SPRING);
  const smoothOpacity = useSpring(spotOpacity, { stiffness: 220, damping: 28 });

  const rotateY = useTransform(smoothX, [0, 1], [-5, 5]);
  const rotateX = useTransform(smoothY, [0, 1], [5, -5]);
  const spotX = useTransform(smoothX, (v) => `${Math.round(v * 100)}%`);
  const spotY = useTransform(smoothY, (v) => `${Math.round(v * 100)}%`);

  const spotlightColor =
    spotlightTone === "light" ? "rgb(247 244 240 / 0.14)" : "rgb(97 59 68 / 0.08)";
  const spotlightBg = useMotionTemplate`radial-gradient(280px circle at ${spotX} ${spotY}, ${spotlightColor}, transparent 75%)`;

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (reducedMotion || event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    pointerX.set(Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)));
    pointerY.set(Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height)));
    spotOpacity.set(1);
  }

  function handlePointerLeave() {
    pointerX.set(0.5);
    pointerY.set(0.5);
    spotOpacity.set(0);
  }

  return (
    <div style={{ perspective: "900px" }}>
      <motion.div
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={reducedMotion ? undefined : { rotateX, rotateY, transformStyle: "preserve-3d" }}
        className={cn("relative rounded-3xl will-change-transform", className)}
      >
        {children}
        {!reducedMotion && (
          <motion.div
            aria-hidden="true"
            style={{ background: spotlightBg, opacity: smoothOpacity }}
            className="pointer-events-none absolute inset-0 rounded-3xl"
          />
        )}
      </motion.div>
    </div>
  );
}
