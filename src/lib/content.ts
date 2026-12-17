// Seluruh konten undangan berada di file ini.
// Ganti data placeholder (rekening, foto, tautan peta) di sini saja.

export type Person = {
  role: string;
  nickname: string;
  fullName: string;
  parents: string;
  photo: Photo;
};

export type Photo = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

export type EventSlug = "pemberkatan" | "resepsi";

export type WeddingEvent = {
  slug: EventSlug;
  title: string;
  dayLabel: string;
  timeLabel: string;
  venue: string;
  /** Waktu mulai dalam ISO 8601 dengan offset WITA (+08:00). */
  start: string;
  /** Waktu selesai (asumsi, hanya dipakai untuk entri kalender). */
  end: string;
  mapsUrl: string;
  calendarDescription: string;
};

export type GiftAccount = {
  bank: string;
  number: string;
  holder: string;
};

export type DressCodeColor = {
  name: string;
  swatch: string;
};

function mapsSearchUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export const site = {
  shortTitle: "Argha & Queensy",
  title: "Undangan Pernikahan Argha & Queensy",
  description:
    "Dengan penuh sukacita kami mengundang Bapak/Ibu/Saudara/i untuk hadir pada pernikahan Argha & Queensy, Selasa, 29 Desember 2026.",
} as const;

export const weddingDate = {
  /** Target hitung mundur: 29 Desember 2026, 13.00 WITA. */
  iso: "2026-12-29T13:00:00+08:00",
  dayLabel: "Selasa, 29 Desember 2026",
  shortLabel: "29 . 12 . 2026",
} as const;

export const groom: Person = {
  role: "Mempelai Pria",
  nickname: "Argha",
  fullName: "Argha Orion Silitonga, S.Kom., M.S",
  parents:
    "Putra ketiga dari Bapak Peltu (Mar)(Purn). Swandi Silitonga, S.Sos dan Ibu Dra. Nelly Kalumata",
  photo: {
    src: "/images/Pria.jpeg",
    alt: "Potret mempelai pria, Argha Orion Silitonga",
    width: 2774,
    height: 4160,
  },
};

export const bride: Person = {
  role: "Mempelai Wanita",
  nickname: "Queensy",
  fullName: "Ns. Queensy Rakian, S.Kep",
  parents: "Putri pertama dari Bapak Stenly Rakian dan Ibu Nouke Saul",
  photo: {
    src: "/images/Wanita.jpeg",
    alt: "Potret mempelai wanita, Queensy Rakian",
    width: 2774,
    height: 4160,
  },
};

export const weddingAudio = {
  src: `/audio/${encodeURIComponent("Bruno Mars - Risk It All [Official Music Video].mp3")}`,
  title: "Risk It All - Bruno Mars",
} as const;

export const openingQuote = {
  text: "Dua jiwa yang dipertemukan dalam satu langkah, berjanji saling menjaga dalam setiap musim kehidupan.",
  attribution: "Argha & Queensy",
} as const;

export const dressCode = {
  title: "Dress Code",
  description:
    "Dengan segala hormat, kami mengundang Bapak/Ibu/Saudara/i untuk mengenakan busana bernuansa berikut.",
  colors: [
    { name: "Ivory", swatch: "#F7F4F0" },
    { name: "Blush Pink", swatch: "#E3B4B8" },
    { name: "Navy", swatch: "#1E2B45" },
  ] satisfies DressCodeColor[],
} as const;

export const heroPhoto: Photo = {
  src: "/images/Hero.PNG",
  alt: "Foto utama Argha dan Queensy",
  width: 1535,
  height: 1024,
};

export const heroPhoto2: Photo = {
  src: "/images/Hero 2.jpeg",
  alt: "Foto utama Argha dan Queensy 2",
  width: 587,
  height: 1066,
};

export const events: WeddingEvent[] = [
  {
    slug: "pemberkatan",
    title: "Pemberkatan Nikah",
    dayLabel: "Selasa, 29 Desember 2026",
    timeLabel: "Pukul 13.00 WITA",
    venue: "Pioneer Chapel, Universitas Klabat",
    start: "2026-12-29T13:00:00+08:00",
    end: "2026-12-29T15:00:00+08:00",
    mapsUrl: mapsSearchUrl("Pioneer Chapel, Universitas Klabat"),
    calendarDescription:
      "Pemberkatan Nikah Argha Orion Silitonga, S.Kom., M.S dan Ns. Queensy Rakian, S.Kep.",
  },
  {
    slug: "resepsi",
    title: "Resepsi Pernikahan",
    dayLabel: "Selasa, 29 Desember 2026",
    timeLabel: "Pukul 17.00 WITA",
    venue: "Nyiur Melambai, Manado",
    start: "2026-12-29T17:00:00+08:00",
    end: "2026-12-29T20:00:00+08:00",
    mapsUrl: mapsSearchUrl("Nyiur Melambai, Manado"),
    calendarDescription:
      "Resepsi Pernikahan Argha Orion Silitonga, S.Kom., M.S dan Ns. Queensy Rakian, S.Kep.",
  },
];

// Placeholder: ganti dengan data rekening yang sebenarnya.
export const giftAccounts: GiftAccount[] = [
  {
    bank: "BCA",
    number: "1280544457",
    holder: "Argha Orion Silitonga",
  },
];

export const gallery: Photo[] = [
  { src: "/images/gallery/Foto 1.jpeg", alt: "Galeri foto 1", width: 852, height: 1280 },
  { src: "/images/gallery/Foto 2.jpeg", alt: "Galeri foto 2", width: 852, height: 1280 },
  { src: "/images/gallery/Foto 3.jpeg", alt: "Galeri foto 3", width: 1064, height: 1600 },
  { src: "/images/gallery/Foto 4.jpeg", alt: "Galeri foto 4", width: 852, height: 1280 },
  { src: "/images/gallery/Foto 5.jpeg", alt: "Galeri foto 5", width: 1280, height: 852 },
  { src: "/images/gallery/Foto 6.jpeg", alt: "Galeri foto 6", width: 1064, height: 1600 },
  { src: "/images/gallery/Foto 7.jpeg", alt: "Galeri foto 7", width: 852, height: 1280 },
  { src: "/images/gallery/Foto 8.jpeg", alt: "Galeri foto 8", width: 852, height: 1280 },
];

export function getEventBySlug(slug: string): WeddingEvent | undefined {
  return events.find((event) => event.slug === slug);
}

/** Mengubah ISO dengan offset menjadi format kalender UTC, mis. 20261229T050000Z. */
export function toCalendarUtc(iso: string): string {
  return new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

export function googleCalendarUrl(event: WeddingEvent): string {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `${event.title} ${site.shortTitle}`,
    dates: `${toCalendarUtc(event.start)}/${toCalendarUtc(event.end)}`,
    details: event.calendarDescription,
    location: event.venue,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
