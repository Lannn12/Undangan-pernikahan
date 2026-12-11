import { cookies } from "next/headers";
import {
  ADMIN_COOKIE_NAME,
  createSessionValue,
  isAdminPasscodeConfigured,
  sessionCookieOptions,
  verifyPasscode,
} from "@/lib/admin-session";
import { errorResponse, jsonResponse, readJsonBody } from "@/lib/http";

const FAILED_ATTEMPT_DELAY_MS = 500;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function POST(request: Request) {
  if (!isAdminPasscodeConfigured()) {
    return errorResponse("ADMIN_PASSCODE belum diatur di server.", 500);
  }

  const parsed = await readJsonBody(request);
  if (!parsed.ok) return parsed.response;

  const passcode =
    typeof parsed.body === "object" && parsed.body !== null
      ? (parsed.body as Record<string, unknown>).passcode
      : undefined;

  if (typeof passcode !== "string" || !verifyPasscode(passcode)) {
    // Jeda tetap untuk memperlambat percobaan menebak passcode.
    await delay(FAILED_ATTEMPT_DELAY_MS);
    return errorResponse("Passcode salah.", 401);
  }

  const sessionValue = createSessionValue();
  if (!sessionValue) {
    return errorResponse("ADMIN_PASSCODE belum diatur di server.", 500);
  }

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, sessionValue, sessionCookieOptions);

  return jsonResponse({ ok: true });
}
