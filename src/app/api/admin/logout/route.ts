import { cookies } from "next/headers";
import { ADMIN_COOKIE_NAME, sessionCookieOptions } from "@/lib/admin-session";
import { jsonResponse } from "@/lib/http";

export async function POST() {
  const cookieStore = await cookies();
  // Atribut harus sama dengan saat cookie dibuat agar browser menghapusnya.
  cookieStore.set(ADMIN_COOKIE_NAME, "", { ...sessionCookieOptions, maxAge: 0 });

  return jsonResponse({ ok: true });
}
