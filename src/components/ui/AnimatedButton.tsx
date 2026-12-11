"use client";

import { AnimatePresence, motion, type HTMLMotionProps } from "framer-motion";
import { Check, LoaderCircle } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "outline" | "ghost" | "light" | "success";
export type ButtonSize = "md" | "sm";
export type ButtonStatus = "idle" | "loading" | "success";

const BASE_CLASSES =
  "inline-flex select-none items-center justify-center rounded-full font-body font-semibold tracking-wide transition-colors duration-300";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "bg-cabernet text-canvas hover:bg-cabernet/90",
  outline:
    "border border-cabernet/30 bg-transparent text-cabernet hover:border-cabernet/60 hover:bg-cabernet/5",
  ghost: "bg-transparent text-cabernet hover:bg-cabernet/10",
  light:
    "bg-canvas text-cabernet hover:bg-creme focus-visible:outline-canvas [--sheen-color:rgb(97_59_68/0.16)]",
  success: "bg-foliage text-canvas focus-visible:outline-canvas",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  md: "min-h-12 px-7 text-sm",
  sm: "min-h-11 px-4 text-[13px]",
};

const CONTENT_CLASSES = "col-start-1 row-start-1 inline-flex items-center justify-center gap-2";

const TAP_TRANSITION = { type: "spring", stiffness: 500, damping: 30 } as const;

export function buttonClassName(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  className?: string,
): string {
  return cn(BASE_CLASSES, VARIANT_CLASSES[variant], SIZE_CLASSES[size], className);
}

type AnimatedButtonProps = Omit<HTMLMotionProps<"button">, "children"> & {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Kilau diagonal untuk tombol CTA utama. */
  sheen?: boolean;
  status?: ButtonStatus;
};

export function AnimatedButton({
  children,
  variant = "primary",
  size = "md",
  sheen = false,
  status = "idle",
  disabled = false,
  className,
  type = "button",
  ...rest
}: AnimatedButtonProps) {
  const busy = status !== "idle";
  const inactive = disabled || busy;

  return (
    <motion.button
      {...rest}
      type={type}
      disabled={inactive}
      aria-busy={status === "loading" ? true : undefined}
      whileTap={inactive ? undefined : { scale: 0.96 }}
      transition={TAP_TRANSITION}
      className={buttonClassName(
        variant,
        size,
        cn(
          sheen && "btn-sheen",
          disabled && !busy && "cursor-not-allowed opacity-50",
          busy && "cursor-progress",
          className,
        ),
      )}
    >
      <span className="relative z-[2] grid place-items-center">
        {/* Salinan tak terlihat menjaga ukuran tombol tetap saat konten berganti. */}
        <span aria-hidden="true" className={cn(CONTENT_CLASSES, "invisible")}>
          {children}
        </span>
        <AnimatePresence mode="wait" initial={false}>
          {status === "idle" && (
            <motion.span
              key="idle"
              className={CONTENT_CLASSES}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
            >
              {children}
            </motion.span>
          )}
          {status === "loading" && (
            <motion.span
              key="loading"
              className={CONTENT_CLASSES}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.18 }}
            >
              <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" />
              <span className="sr-only">Sedang memproses</span>
            </motion.span>
          )}
          {status === "success" && (
            <motion.span
              key="success"
              className={CONTENT_CLASSES}
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ type: "spring", stiffness: 420, damping: 22 }}
            >
              <span className="grid h-6 w-6 place-items-center rounded-full bg-foliage text-white">
                <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
              </span>
              <span className="sr-only">Berhasil</span>
            </motion.span>
          )}
        </AnimatePresence>
      </span>
    </motion.button>
  );
}

type AnimatedLinkProps = Omit<HTMLMotionProps<"a">, "children"> & {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
};

/** Tautan bergaya tombol dengan respons tekan yang sama seperti AnimatedButton. */
export function AnimatedLink({
  children,
  variant = "primary",
  size = "md",
  className,
  ...rest
}: AnimatedLinkProps) {
  return (
    <motion.a
      {...rest}
      whileTap={{ scale: 0.96 }}
      transition={TAP_TRANSITION}
      className={buttonClassName(variant, size, cn("gap-2", className))}
    >
      {children}
    </motion.a>
  );
}
