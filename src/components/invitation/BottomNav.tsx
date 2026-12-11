"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CalendarDays, Heart, House, Images, MailOpen, type LucideIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

type NavItem = {
  id: string;
  label: string;
  icon: LucideIcon;
};

const NAV_ITEMS: NavItem[] = [
  { id: "home", label: "Home", icon: House },
  { id: "mempelai", label: "Mempelai", icon: Heart },
  { id: "acara", label: "Acara", icon: CalendarDays },
  { id: "galeri", label: "Galeri", icon: Images },
  { id: "rsvp", label: "RSVP", icon: MailOpen },
];

type BottomNavProps = {
  visible: boolean;
};

export function BottomNav({ visible }: BottomNavProps) {
  const [activeId, setActiveId] = useState("home");

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (element): element is HTMLElement => element !== null,
    );
    if (sections.length === 0 || typeof IntersectionObserver === "undefined") return;

    // Pita tipis di sekitar 40% tinggi layar: seksi yang melintasinya menjadi aktif.
    // Di seksi tanpa item navigasi (Wedding Gift), item terakhir tetap aktif.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveId(entry.target.id);
        }
      },
      { rootMargin: "-40% 0px -55% 0px", threshold: 0 },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center">
      <AnimatePresence>
        {visible && (
          <motion.nav
            key="bottom-nav"
            aria-label="Navigasi undangan"
            className="pointer-events-auto w-full max-w-[430px] px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:max-w-lg md:pb-5"
            initial={{ y: "120%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "120%", opacity: 0 }}
            transition={{ duration: 0.6, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <ul className="grid grid-cols-5 gap-1 rounded-full border border-white/60 bg-canvas/75 p-1.5 shadow-lg shadow-cabernet/15 backdrop-blur-xl">
              {NAV_ITEMS.map((item) => {
                const active = item.id === activeId;
                const Icon = item.icon;

                return (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      aria-current={active ? "true" : undefined}
                      className={cn(
                        "relative flex min-h-[3.25rem] flex-col items-center justify-center gap-0.5 rounded-full text-[11px] font-semibold transition-colors duration-150 md:text-xs",
                        active ? "text-canvas" : "text-ink/80 hover:text-cabernet",
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="bottom-nav-active"
                          aria-hidden="true"
                          className="absolute inset-0 rounded-full bg-cabernet"
                          transition={{ type: "spring", stiffness: 420, damping: 34 }}
                        />
                      )}
                      <Icon className="relative z-10 h-[18px] w-[18px]" aria-hidden="true" />
                      <span className="relative z-10">{item.label}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </div>
  );
}
