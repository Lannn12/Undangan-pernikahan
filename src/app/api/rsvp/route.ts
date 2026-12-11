import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";
import { errorResponse, jsonResponse, readJsonBody } from "@/lib/http";
import { PUBLIC_WISH_COLUMNS, RSVP_COLUMNS, isUuid, validateRsvpInput } from "@/lib/rsvp";
import { SUPABASE_NOT_CONFIGURED_MESSAGE, getSupabaseAdmin } from "@/lib/supabase-admin";

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

const SAVE_FAILED_MESSAGE = "RSVP belum berhasil disimpan. Silakan coba lagi.";
const NOT_FOUND_MESSAGE = "RSVP tidak ditemukan.";

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function hasHoneypot(body: unknown): boolean {
  if (typeof body !== "object" || body === null) return false;
  const website = (body as Record<string, unknown>).website;
  return typeof website === "string" && website.trim().length > 0;
}

/** Feed ucapan publik: hanya baris yang terlihat dan memiliki ucapan. */
export async function GET(request: NextRequest) {
  const supabase = getSupabaseAdmin();
  if (!supabase) return errorResponse(SUPABASE_NOT_CONFIGURED_MESSAGE, 503);

  const params = request.nextUrl.searchParams;

  const requestedLimit = Number.parseInt(params.get("limit") ?? "", 10);
  const limit = Number.isFinite(requestedLimit)
    ? Math.min(MAX_LIMIT, Math.max(1, requestedLimit))
    : DEFAULT_LIMIT;

  const before = params.get("before");
  if (before !== null && Number.isNaN(Date.parse(before))) {
    return errorResponse("Parameter before tidak valid.", 400);
  }

  // Ambil satu baris lebih banyak untuk mengetahui apakah masih ada halaman berikutnya.
  let query = supabase
    .from("rsvps")
    .select(PUBLIC_WISH_COLUMNS)
    .eq("is_visible", true)
    .not("wish_message", "is", null)
    .order("created_at", { ascending: false })
    .limit(limit + 1);

  if (before !== null) {
    query = query.lt("created_at", before);
  }

  const { data, error } = await query;
  if (error) {
    console.error("GET /api/rsvp gagal:", error.message);
    return errorResponse("Ucapan belum dapat dimuat.", 500);
  }

  const rows = data ?? [];
  return jsonResponse({
    wishes: rows.slice(0, limit),
    hasMore: rows.length > limit,
  });
}

/** Membuat RSVP baru dan mengembalikan token edit untuk perangkat pengirim. */
export async function POST(request: Request) {
  const parsed = await readJsonBody(request);
  if (!parsed.ok) return parsed.response;

  if (hasHoneypot(parsed.body)) {
    return errorResponse("Permintaan ditolak.", 400);
  }

  const validation = validateRsvpInput(parsed.body);
  if (!validation.ok) return errorResponse(validation.error, 400);

  const supabase = getSupabaseAdmin();
  if (!supabase) return errorResponse(SUPABASE_NOT_CONFIGURED_MESSAGE, 503);

  const editToken = randomBytes(32).toString("base64url");

  const { data, error } = await supabase
    .from("rsvps")
    .insert({ ...validation.values, edit_token_hash: hashToken(editToken) })
    .select(RSVP_COLUMNS)
    .single();

  if (error || !data) {
    console.error("POST /api/rsvp gagal:", error?.message);
    return errorResponse(SAVE_FAILED_MESSAGE, 500);
  }

  return jsonResponse({ rsvp: data, editToken }, 201);
}

/** Memperbarui RSVP milik perangkat yang memegang token edit. */
export async function PATCH(request: Request) {
  const parsed = await readJsonBody(request);
  if (!parsed.ok) return parsed.response;

  if (hasHoneypot(parsed.body)) {
    return errorResponse("Permintaan ditolak.", 400);
  }

  const body =
    typeof parsed.body === "object" && parsed.body !== null
      ? (parsed.body as Record<string, unknown>)
      : {};

  const { id, editToken } = body;
  if (!isUuid(id) || typeof editToken !== "string" || editToken.length === 0) {
    return errorResponse(NOT_FOUND_MESSAGE, 404);
  }

  const validation = validateRsvpInput(parsed.body);
  if (!validation.ok) return errorResponse(validation.error, 400);

  const supabase = getSupabaseAdmin();
  if (!supabase) return errorResponse(SUPABASE_NOT_CONFIGURED_MESSAGE, 503);

  const { data: existing, error: lookupError } = await supabase
    .from("rsvps")
    .select("edit_token_hash")
    .eq("id", id)
    .maybeSingle();

  if (lookupError) {
    console.error("PATCH /api/rsvp gagal membaca baris:", lookupError.message);
    return errorResponse(SAVE_FAILED_MESSAGE, 500);
  }

  // Baris tidak ada dan token salah dibalas sama, agar id tidak bisa ditebak.
  const storedHash = typeof existing?.edit_token_hash === "string" ? existing.edit_token_hash : null;
  if (storedHash === null) return errorResponse(NOT_FOUND_MESSAGE, 404);

  const expected = Buffer.from(storedHash, "utf8");
  const received = Buffer.from(hashToken(editToken), "utf8");
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) {
    return errorResponse(NOT_FOUND_MESSAGE, 404);
  }

  // is_visible sengaja tidak disentuh: keputusan moderasi admin tetap berlaku.
  const { data, error } = await supabase
    .from("rsvps")
    .update(validation.values)
    .eq("id", id)
    .select(RSVP_COLUMNS)
    .maybeSingle();

  if (error) {
    console.error("PATCH /api/rsvp gagal:", error.message);
    return errorResponse(SAVE_FAILED_MESSAGE, 500);
  }
  if (!data) return errorResponse(NOT_FOUND_MESSAGE, 404);

  return jsonResponse({ rsvp: data });
}
