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

export function CoverOverlay({ opened, guestName, onOpen }: CoverOverlayProps) {
  return (
    <AnimatePresence>
      {!opened && (
        <motion.div
          key="cover"
          className={COVER_SHELL_CLASSES}
          initial={false}
          exit={{ y: "-100%", pointerEvents: "none" }}
          transition={{ duration: 0.95, ease: [0.76, 0, 0.24, 1] }}
        >
          <div className={COVER_FRAME_CLASSES}>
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
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
