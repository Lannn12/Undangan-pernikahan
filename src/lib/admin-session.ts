import "server-only";

import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";

export const ADMIN_COOKIE_NAME = "aq_admin_session";

const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

/**
 * Kunci HMAC diturunkan dari passcode dan service role key, sehingga mengganti
 * passcode otomatis membatalkan seluruh sesi yang sudah ada.
 */
function getSigningKey(): Buffer | null {
  const passcode = process.env.ADMIN_PASSCODE;
  if (!passcode) return null;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
  return createHash("sha256").update(`aq-admin-session\n${passcode}\n${serviceRoleKey}`).digest();
}

function sign(expiry: string, key: Buffer): string {
  return createHmac("sha256", key).update(expiry).digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const left = createHash("sha256").update(a).digest();
  const right = createHash("sha256").update(b).digest();
  return timingSafeEqual(left, right);
}

export function isAdminPasscodeConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSCODE);
}

/** Membandingkan passcode dalam waktu konstan (atas hash kedua nilai). */
export function verifyPasscode(input: string): boolean {
  const passcode = process.env.ADMIN_PASSCODE;
  if (!passcode) return false;
  return safeEqual(input, passcode);
}

/** Nilai cookie berformat "<expiry ms>.<HMAC-SHA256 hex>". */
export function createSessionValue(): string | null {
  const key = getSigningKey();
  if (!key) return null;
  const expiry = String(Date.now() + SESSION_MAX_AGE_SECONDS * 1000);
  return `${expiry}.${sign(expiry, key)}`;
}

export function verifySessionValue(value: string | undefined): boolean {
  if (!value) return false;
  const key = getSigningKey();
  if (!key) return false;

  const separator = value.indexOf(".");
  if (separator <= 0) return false;

  const expiry = value.slice(0, separator);
  const signature = value.slice(separator + 1);
  if (!/^\d{1,16}$/.test(expiry)) return false;
  if (!safeEqual(signature, sign(expiry, key))) return false;

  return Number(expiry) > Date.now();
}

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: SESSION_MAX_AGE_SECONDS,
};

/** Dipakai di server component dan route handler untuk memeriksa sesi admin. */
export async function isAdminRequest(): Promise<boolean> {
  // Masa berlaku sesi dibandingkan dengan waktu saat ini, jadi pemeriksaan harus
  // menunggu permintaan nyata. Tanpa ini, Next menjalankannya juga saat prerender
  // dan menolak pembacaan Date.now() di verifySessionValue.
  await connection();
  const cookieStore = await cookies();
  return verifySessionValue(cookieStore.get(ADMIN_COOKIE_NAME)?.value);
}
