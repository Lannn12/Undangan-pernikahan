// Utilitas umum yang aman dipakai di client maupun server.

export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

export const NETWORK_ERROR_MESSAGE =
  "Tidak dapat terhubung ke server. Periksa koneksi internet Anda lalu coba lagi.";

/** Membaca body JSON dari respons tanpa melempar galat. */
export async function readJson(response: Response): Promise<unknown> {
  try {
    return (await response.json()) as unknown;
  } catch {
    return null;
  }
}

/** Mengambil pesan galat dari body `{ error: string }`, atau memakai pesan cadangan. */
export function errorMessageFrom(data: unknown, fallback: string): string {
  if (typeof data === "object" && data !== null) {
    const message = (data as Record<string, unknown>).error;
    if (typeof message === "string" && message.length > 0) return message;
  }
  return fallback;
}

/** Inisial dari kata pertama dan terakhir, mis. "Budi Santoso" menjadi "BS". */
export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  const first = Array.from(words[0])[0] ?? "";
  const last = words.length > 1 ? (Array.from(words[words.length - 1])[0] ?? "") : "";
  return `${first}${last}`.toLocaleUpperCase("id-ID");
}

const relativeFormatter = new Intl.RelativeTimeFormat("id", { numeric: "auto" });

const RELATIVE_UNITS: ReadonlyArray<{ unit: Intl.RelativeTimeFormatUnit; seconds: number }> = [
  { unit: "year", seconds: 31_557_600 },
  { unit: "month", seconds: 2_629_800 },
  { unit: "week", seconds: 604_800 },
  { unit: "day", seconds: 86_400 },
  { unit: "hour", seconds: 3_600 },
  { unit: "minute", seconds: 60 },
];

/** Waktu relatif berbahasa Indonesia, mis. "5 menit yang lalu". */
export function formatRelativeTime(iso: string, now: number): string {
  const then = Date.parse(iso);
  if (Number.isNaN(then)) return "";
  const diffSeconds = Math.round((then - now) / 1000);
  const absolute = Math.abs(diffSeconds);
  if (absolute < 45) return "baru saja";
  for (const { unit, seconds } of RELATIVE_UNITS) {
    if (absolute >= seconds) {
      return relativeFormatter.format(Math.round(diffSeconds / seconds), unit);
    }
  }
  return relativeFormatter.format(Math.round(diffSeconds / 60), "minute");
}

const dateTimeFormatter = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Makassar",
});

/** Tanggal dan jam dalam zona WITA, mis. "1 Des 2026, 09.15 WITA". */
export function formatDateTimeWita(iso: string): string {
  const time = Date.parse(iso);
  if (Number.isNaN(time)) return "";
  return `${dateTimeFormatter.format(time)} WITA`;
}

/** Menyalin teks; memakai fallback execCommand untuk browser dalam aplikasi. */
export async function copyText(text: string): Promise<boolean> {
  if (typeof window === "undefined") return false;

  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Lanjut ke fallback di bawah.
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "0";
    textarea.style.left = "0";
    textarea.style.opacity = "0";
    textarea.style.fontSize = "16px";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    const succeeded = document.execCommand("copy");
    document.body.removeChild(textarea);
    return succeeded;
  } catch {
    return false;
  }
}

function csvCell(value: string | number): string {
  let text = String(value);
  // Mencegah formula injection saat file dibuka di Excel.
  if (/^[=+\-@\t\r]/.test(text)) {
    text = `'${text}`;
  }
  return `"${text.replace(/"/g, '""')}"`;
}

/** CSV dengan BOM UTF-8 agar karakter non-ASCII terbaca benar di Excel. */
export function toCsv(headers: string[], rows: Array<Array<string | number>>): string {
  const lines = [headers, ...rows].map((row) => row.map(csvCell).join(","));
  return `\uFEFF${lines.join("\r\n")}\r\n`;
}

export function downloadTextFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.style.display = "none";
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

let scrollLockCount = 0;

/**
 * Berpindah halaman dengan memuat ulang dokumen secara penuh.
 *
 * Sengaja tidak memakai router Next (berbeda dari saran aturan lint
 * no-location-assign-relative-destination): dengan Cache Components, rute
 * sebelumnya tetap ter-mount dalam keadaan tersembunyi setelah navigasi client.
 * Untuk masuk/keluar admin itu berarti passcode di form login atau data tamu di
 * dashboard akan tetap berada di memori halaman. Muat ulang penuh membuangnya.
 */
export function hardNavigate(path: string): void {
  window.location.assign(path);
}

/** Mengunci scroll halaman. Aman dipanggil bertumpuk (cover, lightbox, dialog). */
export function lockScroll(): () => void {
  if (typeof document === "undefined") return () => {};
  scrollLockCount += 1;
  if (scrollLockCount === 1) {
    document.documentElement.style.overflow = "hidden";
  }
  let released = false;
  return () => {
    if (released) return;
    released = true;
    scrollLockCount = Math.max(0, scrollLockCount - 1);
    if (scrollLockCount === 0) {
      document.documentElement.style.overflow = "";
    }
  };
}
