"use client";

import { AnimatePresence, motion } from "framer-motion";
import { MailOpen } from "lucide-react";
import { AnimatedButton } from "@/components/ui/AnimatedButton";
import {
  COVER_FRAME_CLASSES,
  COVER_SHELL_CLASSES,
  CoverContent,
} from "@/components/invitation/CoverContent";

type CoverOverlayProps = {
  opened: boolean;
  guestName: string;
  onOpen: () => void;
};

const DOOR_TRANSITION = { duration: 1.25, ease: [0.22, 1, 0.36, 1] } as const;
const CARD_EXIT_TRANSITION = { duration: 0.65, ease: [0.22, 1, 0.36, 1] } as const;

export function CoverOverlay({ opened, guestName, onOpen }: CoverOverlayProps) {
  return (
    <AnimatePresence>
      {!opened && (
        <motion.div
          key="cover"
          className={COVER_SHELL_CLASSES}
          style={{ perspective: "1400px" }}
          initial={false}
          exit={{ backgroundColor: "rgba(44, 34, 36, 0)", pointerEvents: "none" }}
          transition={{ duration: 1.3 }}
        >
          {/* Gerbang ganda 3D bernuansa noir (ink dan cabernet) yang terbuka ke kiri-kanan. */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-1/2 origin-left border-r border-creme/20 bg-gradient-to-r from-ink via-cabernet to-ink/95 shadow-2xl"
            style={{ transformStyle: "preserve-3d" }}
            initial={false}
            exit={{ rotateY: -102, opacity: 0.15 }}
            transition={DOOR_TRANSITION}
          >
            <div className="absolute inset-y-6 left-6 right-3 border border-creme/15" />
          </motion.div>

          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-1/2 origin-right border-l border-creme/20 bg-gradient-to-l from-ink via-cabernet to-ink/95 shadow-2xl"
            style={{ transformStyle: "preserve-3d" }}
            initial={false}
            exit={{ rotateY: 102, opacity: 0.15 }}
            transition={DOOR_TRANSITION}
          >
            <div className="absolute inset-y-6 left-3 right-6 border border-creme/15" />
          </motion.div>

          {/* Kartu cover melakukan efek zoom-in sinematik sebelum gerbang terbuka penuh. */}
          <motion.div
            className={`relative z-10 ${COVER_FRAME_CLASSES}`}
            initial={false}
            exit={{ scale: 1.14, opacity: 0 }}
            transition={CARD_EXIT_TRANSITION}
          >
            <CoverContent
              guestSlot={
                <p className="line-clamp-3 break-words font-display text-3xl font-semibold leading-tight text-canvas md:text-4xl">
                  {guestName}
                </p>
              }
              actionSlot={
                <AnimatedButton variant="light" sheen onClick={onOpen}>
                  <MailOpen className="h-4 w-4" aria-hidden="true" />
                  Buka Undangan
                </AnimatedButton>
              }
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
