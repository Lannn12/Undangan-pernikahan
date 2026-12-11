"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

type RevealCardProps = {
  children: ReactNode;
  className?: string;
  /** Jeda sebelum animasi dimulai, dalam detik. */
  delay?: number;
};

/** Muncul perlahan dari bawah saat masuk viewport, hanya sekali. */
export function RevealCard({ children, className, delay = 0 }: RevealCardProps) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
