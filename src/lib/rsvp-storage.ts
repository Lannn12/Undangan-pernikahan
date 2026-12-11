// Penyimpanan RSVP per perangkat (localStorage) sebagai external store,
// dipakai lewat useSyncExternalStore agar aman terhadap hydration.
import { isAttendance, isUuid, type Attendance } from "@/lib/rsvp";

export type StoredRsvp = {
  id: string;
  editToken: string;
  guestName: string;
  attendance: Attendance;
  wishMessage: string;
};

const STORAGE_KEY = "aq-rsvp-v1";

let cached: StoredRsvp | null | undefined;
const listeners = new Set<() => void>();

function parseStored(raw: string | null): StoredRsvp | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== "object" || value === null) return null;
    const record = value as Record<string, unknown>;
    if (
      !isUuid(record.id) ||
      typeof record.editToken !== "string" ||
      record.editToken.length === 0 ||
      typeof record.guestName !== "string" ||
      !isAttendance(record.attendance)
    ) {
      return null;
    }
    return {
      id: record.id,
      editToken: record.editToken,
      guestName: record.guestName,
      attendance: record.attendance,
      wishMessage: typeof record.wishMessage === "string" ? record.wishMessage : "",
    };
  } catch {
    return null;
  }
}

function readFromStorage(): StoredRsvp | null {
  try {
    return parseStored(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

function emit(): void {
  listeners.forEach((listener) => listener());
}

function handleStorageEvent(event: StorageEvent): void {
  if (event.key !== null && event.key !== STORAGE_KEY) return;
  cached = readFromStorage();
  emit();
}

export function subscribeStoredRsvp(listener: () => void): () => void {
  listeners.add(listener);
  if (listeners.size === 1) {
    window.addEventListener("storage", handleStorageEvent);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      window.removeEventListener("storage", handleStorageEvent);
    }
  };
}

export function getStoredRsvpSnapshot(): StoredRsvp | null {
  if (cached === undefined) {
    cached = readFromStorage();
  }
  return cached;
}

/** undefined menandai "belum diketahui" selama render server dan hydration. */
export function getStoredRsvpServerSnapshot(): undefined {
  return undefined;
}

export function saveStoredRsvp(value: StoredRsvp): void {
  cached = value;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Mode privat atau kuota penuh: nilai tetap tersimpan di memori selama sesi.
  }
  emit();
}

export function clearStoredRsvp(): void {
  cached = null;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Abaikan: penyimpanan tidak tersedia.
  }
  emit();
}
