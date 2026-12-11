"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CalendarDays, CalendarPlus, ChevronDown, Clock, Download, ExternalLink, MapPin } from "lucide-react";
import { useId, useState } from "react";
import { SectionHeading } from "@/components/invitation/SectionHeading";
import { AnimatedButton, AnimatedLink } from "@/components/ui/AnimatedButton";
import { RevealCard } from "@/components/ui/RevealCard";
import { TiltCard } from "@/components/ui/TiltCard";
import { events, googleCalendarUrl, type WeddingEvent } from "@/lib/content";
import { cn } from "@/lib/utils";

const MENU_LINK_CLASSES =
  "flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium text-ink transition-colors hover:bg-creme/50";

function EventCard({ event }: { event: WeddingEvent }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();

  return (
    <TiltCard spotlightTone="dark">
      <article className="relative rounded-3xl border border-creme bg-canvas p-6 text-center shadow-sm transition-colors duration-300 ease-out hover:border-cabernet/40 hover:shadow-xl md:p-8">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-3.5 top-3.5 h-3.5 w-3.5 border-l border-t border-cabernet/35"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-3.5 top-3.5 h-3.5 w-3.5 border-r border-t border-cabernet/35"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3.5 left-3.5 h-3.5 w-3.5 border-b border-l border-cabernet/35"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3.5 right-3.5 h-3.5 w-3.5 border-b border-r border-cabernet/35"
      />
      <h3 className="font-display text-3xl font-semibold leading-tight text-cabernet">
        {event.title}
      </h3>
      <div aria-hidden="true" className="mx-auto mt-4 h-px w-16 bg-winterscape" />

      <dl className="mt-5 space-y-3 text-sm text-ink">
        <div className="flex items-center justify-center gap-2.5">
          <dt>
            <CalendarDays className="h-4 w-4 text-cabernet" aria-hidden="true" />
            <span className="sr-only">Hari dan tanggal</span>
          </dt>
          <dd className="font-medium">{event.dayLabel}</dd>
        </div>
        <div className="flex items-center justify-center gap-2.5">
          <dt>
            <Clock className="h-4 w-4 text-cabernet" aria-hidden="true" />
            <span className="sr-only">Waktu</span>
          </dt>
          <dd className="font-medium">{event.timeLabel}</dd>
        </div>
        <div className="flex items-center justify-center gap-2.5">
          <dt>
            <MapPin className="h-4 w-4 text-cabernet" aria-hidden="true" />
            <span className="sr-only">Lokasi</span>
          </dt>
          <dd className="font-medium">{event.venue}</dd>
        </div>
      </dl>

      <div className="mt-6 flex flex-col gap-3">
        <AnimatedLink
          href={event.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          variant="primary"
          className="w-full"
        >
          <MapPin className="h-4 w-4" aria-hidden="true" />
          Buka Google Maps
        </AnimatedLink>

        <AnimatedButton
          variant="outline"
          className="w-full"
          aria-expanded={menuOpen}
          aria-controls={menuId}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <CalendarPlus className="h-4 w-4" aria-hidden="true" />
          Simpan ke Kalender
          <ChevronDown
            className={cn("h-4 w-4 transition-transform duration-300", menuOpen && "rotate-180")}
            aria-hidden="true"
          />
        </AnimatedButton>

        <div id={menuId}>
          <AnimatePresence initial={false}>
            {menuOpen && (
              <motion.div
                key="calendar-menu"
                className="overflow-hidden"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              >
                <ul className="rounded-2xl border border-creme bg-white/60 p-1.5 text-left">
                  <li>
                    <a
                      href={googleCalendarUrl(event)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={MENU_LINK_CLASSES}
                      onClick={() => setMenuOpen(false)}
                    >
                      <ExternalLink className="h-4 w-4 shrink-0 text-cabernet" aria-hidden="true" />
                      Google Calendar
                    </a>
                  </li>
                  <li>
                    <a
                      href={`/api/calendar/${event.slug}`}
                      download
                      className={MENU_LINK_CLASSES}
                      onClick={() => setMenuOpen(false)}
                    >
                      <Download className="h-4 w-4 shrink-0 text-cabernet" aria-hidden="true" />
                      Unduh file kalender (.ics)
                    </a>
                  </li>
                </ul>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </article>
    </TiltCard>
  );
}

export function EventCards() {
  return (
    <section
      id="acara"
      aria-label="Rangkaian acara"
      className="scroll-mt-4 bg-canvas px-6 py-16 md:px-10 md:py-24"
    >
      <div className="mx-auto max-w-5xl">
        <RevealCard>
          <SectionHeading
            eyebrow="Rangkaian Acara"
            title="Waktu & Tempat"
            description="Merupakan suatu kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir."
          />
        </RevealCard>

        <div className="mt-10 grid gap-6 md:mt-14 md:grid-cols-2 md:items-start lg:gap-8">
          {events.map((event, index) => (
            <RevealCard key={event.slug} delay={index * 0.08}>
              <EventCard event={event} />
            </RevealCard>
          ))}
        </div>
      </div>
    </section>
  );
}
