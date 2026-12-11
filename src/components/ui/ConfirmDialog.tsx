"use client";

import { AnimatePresence, motion } from "framer-motion";
import { TriangleAlert } from "lucide-react";
import { useEffect, useId, useRef } from "react";
import { AnimatedButton } from "@/components/ui/AnimatedButton";
import { lockScroll } from "@/lib/utils";

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  /** true selama permintaan berjalan; tombol dikunci dan dialog tidak bisa ditutup. */
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmDialog({ open, ...panelProps }: ConfirmDialogProps) {
  return <AnimatePresence>{open && <DialogPanel key="confirm-dialog" {...panelProps} />}</AnimatePresence>;
}

function DialogPanel({
  title,
  description,
  confirmLabel,
  cancelLabel = "Batal",
  busy = false,
  onConfirm,
  onCancel,
}: Omit<ConfirmDialogProps, "open">) {
  const titleId = useId();
  const descriptionId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const release = lockScroll();
    panelRef.current?.querySelector<HTMLButtonElement>("button")?.focus();

    return () => {
      release();
      previouslyFocused?.focus();
    };
  }, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        if (!busy) onCancel();
        return;
      }

      if (event.key !== "Tab") return;

      const focusable = Array.from(
        panelRef.current?.querySelectorAll<HTMLButtonElement>("button:not([disabled])") ?? [],
      );
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }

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
  }, [busy, onCancel]);

  return (
    <motion.div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-ink/60 p-4 backdrop-blur-sm sm:items-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={() => {
        if (!busy) onCancel();
      }}
    >
      <motion.div
        ref={panelRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        className="w-full max-w-sm rounded-3xl border border-creme bg-canvas p-6 shadow-2xl"
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.97 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start gap-4">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-cabernet/10 text-cabernet">
            <TriangleAlert className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 id={titleId} className="font-display text-2xl font-semibold leading-tight text-cabernet">
              {title}
            </h2>
            <p id={descriptionId} className="mt-2 break-words text-sm leading-relaxed text-ink/80">
              {description}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <AnimatedButton variant="outline" size="sm" disabled={busy} onClick={onCancel}>
            {cancelLabel}
          </AnimatedButton>
          <AnimatedButton
            variant="primary"
            size="sm"
            status={busy ? "loading" : "idle"}
            onClick={onConfirm}
          >
            {confirmLabel}
          </AnimatedButton>
        </div>
      </motion.div>
    </motion.div>
  );
}
