// Tipe dan validasi RSVP. File ini aman diimpor dari client maupun server.

export const SUBMISSION_ATTENDANCE_VALUES = ["tidak_datang", "1_orang", "2_orang"] as const;

// Nilai '3_orang' tetap dipertahankan untuk membaca data lama yang sudah masuk di database.
export const ATTENDANCE_VALUES = ["tidak_datang", "1_orang", "2_orang", "3_orang"] as const;

export type Attendance = (typeof ATTENDANCE_VALUES)[number];
export type SubmissionAttendance = (typeof SUBMISSION_ATTENDANCE_VALUES)[number];

export const GUEST_COUNT_BY_ATTENDANCE: Record<SubmissionAttendance, number> = {
  tidak_datang: 0,
  "1_orang": 1,
  "2_orang": 2,
};

export const ATTENDANCE_LABEL: Record<Attendance, string> = {
  tidak_datang: "Tidak Datang",
  "1_orang": "1 Orang",
  "2_orang": "2 Orang",
  "3_orang": "3 Orang",
};

export const ATTENDANCE_OPTIONS: ReadonlyArray<{
  value: SubmissionAttendance;
  label: string;
  description: string;
}> = [
  { value: "tidak_datang", label: "Tidak Datang", description: "Mohon maaf, belum bisa hadir" },
  { value: "1_orang", label: "1 Orang", description: "Saya akan hadir sendiri" },
  { value: "2_orang", label: "2 Orang", description: "Saya hadir berdua" },
];

export const GUEST_NAME_MAX = 80;
export const WISH_MESSAGE_MAX = 500;

export const RSVP_COLUMNS =
  "id, guest_name, attendance, guest_count, wish_message, is_visible, created_at";
export const PUBLIC_WISH_COLUMNS = "id, guest_name, attendance, wish_message, created_at";

export type RsvpRow = {
  id: string;
  guest_name: string;
  attendance: Attendance;
  guest_count: number;
  wish_message: string | null;
  is_visible: boolean;
  created_at: string;
};

export type PublicWish = {
  id: string;
  guest_name: string;
  attendance: Attendance;
  wish_message: string;
  created_at: string;
};

export type RsvpValues = {
  guest_name: string;
  attendance: Attendance;
  guest_count: number;
  wish_message: string | null;
};

export type ValidationResult =
  | { ok: true; values: RsvpValues }
  | { ok: false; error: string };

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_PATTERN.test(value);
}

export function isAttendance(value: unknown): value is Attendance {
  return typeof value === "string" && (ATTENDANCE_VALUES as readonly string[]).includes(value);
}

export function isSubmissionAttendance(value: unknown): value is SubmissionAttendance {
  return (
    typeof value === "string" &&
    (SUBMISSION_ATTENDANCE_VALUES as readonly string[]).includes(value)
  );
}

/** Panjang dalam code point, sama dengan char_length() di PostgreSQL. */
export function codePointLength(value: string): number {
  return Array.from(value).length;
}

/** Nama dari input bebas: buang karakter kontrol, rapikan spasi, potong 80 karakter. */
export function normalizeGuestName(value: unknown): string {
  if (typeof value !== "string") return "";
  const cleaned = value
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return Array.from(cleaned).slice(0, GUEST_NAME_MAX).join("").trim();
}

/** Ucapan: buang karakter kontrol selain baris baru, rapikan baris kosong berlebih. */
export function normalizeWishMessage(value: unknown): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function validateRsvpInput(input: unknown): ValidationResult {
  if (typeof input !== "object" || input === null) {
    return { ok: false, error: "Data RSVP tidak valid." };
  }

  const body = input as Record<string, unknown>;

  if (typeof body.guestName !== "string") {
    return { ok: false, error: "Nama wajib diisi." };
  }
  const rawName = body.guestName.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim();
  if (rawName.length === 0) {
    return { ok: false, error: "Nama wajib diisi." };
  }
  if (codePointLength(rawName) > GUEST_NAME_MAX) {
    return { ok: false, error: `Nama maksimal ${GUEST_NAME_MAX} karakter.` };
  }

  if (!isSubmissionAttendance(body.attendance)) {
    return { ok: false, error: "Pilih salah satu konfirmasi kehadiran." };
  }

  if (
    body.wishMessage !== undefined &&
    body.wishMessage !== null &&
    typeof body.wishMessage !== "string"
  ) {
    return { ok: false, error: "Ucapan tidak valid." };
  }
  const wish = normalizeWishMessage(body.wishMessage ?? "");
  if (codePointLength(wish) > WISH_MESSAGE_MAX) {
    return { ok: false, error: `Ucapan maksimal ${WISH_MESSAGE_MAX} karakter.` };
  }

  return {
    ok: true,
    values: {
      guest_name: rawName,
      attendance: body.attendance,
      guest_count: GUEST_COUNT_BY_ATTENDANCE[body.attendance],
      wish_message: wish.length > 0 ? wish : null,
    },
  };
}

export function toPublicWish(row: RsvpRow): PublicWish | null {
  if (!row.is_visible || row.wish_message === null) return null;
  return {
    id: row.id,
    guest_name: row.guest_name,
    attendance: row.attendance,
    wish_message: row.wish_message,
    created_at: row.created_at,
  };
}

/** Memvalidasi bentuk baris RSVP dari respons API sebelum dipakai di client. */
export function parseRsvpRow(value: unknown): RsvpRow | null {
  if (typeof value !== "object" || value === null) return null;
  const record = value as Record<string, unknown>;
  if (
    !isUuid(record.id) ||
    typeof record.guest_name !== "string" ||
    !isAttendance(record.attendance) ||
    typeof record.guest_count !== "number" ||
    (record.wish_message !== null && typeof record.wish_message !== "string") ||
    typeof record.is_visible !== "boolean" ||
    typeof record.created_at !== "string"
  ) {
    return null;
  }
  return {
    id: record.id,
    guest_name: record.guest_name,
    attendance: record.attendance,
    guest_count: record.guest_count,
    wish_message: record.wish_message,
    is_visible: record.is_visible,
    created_at: record.created_at,
  };
}

export function parsePublicWish(value: unknown): PublicWish | null {
  if (typeof value !== "object" || value === null) return null;
  const record = value as Record<string, unknown>;
  if (
    !isUuid(record.id) ||
    typeof record.guest_name !== "string" ||
    !isAttendance(record.attendance) ||
    typeof record.wish_message !== "string" ||
    typeof record.created_at !== "string"
  ) {
    return null;
  }
  return {
    id: record.id,
    guest_name: record.guest_name,
    attendance: record.attendance,
    wish_message: record.wish_message,
    created_at: record.created_at,
  };
}

export function parseList<T>(value: unknown, parseItem: (item: unknown) => T | null): T[] {
  if (!Array.isArray(value)) return [];
  const items: T[] = [];
  for (const entry of value) {
    const parsed = parseItem(entry);
    if (parsed) items.push(parsed);
  }
  return items;
}
