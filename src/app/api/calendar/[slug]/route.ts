import { events, getEventBySlug, site, toCalendarUtc, type WeddingEvent } from "@/lib/content";

type RouteParams = { params: Promise<{ slug: string }> };

// DTSTAMP dibuat tetap (bukan waktu saat ini) supaya isi file deterministik
// dan kedua file kalender bisa dibuat statis saat build.
const DTSTAMP = "20261201T000000Z";

/** Kedua slug yang dikenal dibuat saat build; slug lain dibalas 404. */
export function generateStaticParams() {
  return events.map((event) => ({ slug: event.slug }));
}

/** Escape teks sesuai RFC 5545 (backslash, titik koma, koma, baris baru). */
function escapeText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

/** Melipat baris yang lebih panjang dari 75 oktet, tanpa memotong karakter multibyte. */
function foldLine(line: string): string {
  const encoder = new TextEncoder();
  if (encoder.encode(line).length <= 75) return line;

  const parts: string[] = [];
  let current = "";
  let currentBytes = 0;

  for (const character of Array.from(line)) {
    const size = encoder.encode(character).length;
    // Baris lanjutan diawali satu spasi, sehingga jatahnya 74 oktet.
    const limit = parts.length === 0 ? 75 : 74;
    if (currentBytes + size > limit) {
      parts.push(current);
      current = "";
      currentBytes = 0;
    }
    current += character;
    currentBytes += size;
  }
  if (current.length > 0) parts.push(current);

  return parts.join("\r\n ");
}

function buildCalendar(event: WeddingEvent): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Argha & Queensy//Undangan Pernikahan//ID",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${event.slug}-20261229@undangan-argha-queensy`,
    `DTSTAMP:${DTSTAMP}`,
    `DTSTART:${toCalendarUtc(event.start)}`,
    `DTEND:${toCalendarUtc(event.end)}`,
    `SUMMARY:${escapeText(`${event.title} ${site.shortTitle}`)}`,
    `DESCRIPTION:${escapeText(event.calendarDescription)}`,
    `LOCATION:${escapeText(event.venue)}`,
    "STATUS:CONFIRMED",
    "TRANSP:OPAQUE",
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return `${lines.map(foldLine).join("\r\n")}\r\n`;
}

export async function GET(_request: Request, { params }: RouteParams) {
  const { slug } = await params;
  const event = getEventBySlug(slug);

  if (!event) {
    return new Response("Acara tidak ditemukan.", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  return new Response(buildCalendar(event), {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${event.slug}-argha-queensy.ics"`,
    },
  });
}
