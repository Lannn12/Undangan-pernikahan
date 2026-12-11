import { isAdminRequest } from "@/lib/admin-session";
import { errorResponse, jsonResponse, readJsonBody } from "@/lib/http";
import { RSVP_COLUMNS, isUuid } from "@/lib/rsvp";
import { SUPABASE_NOT_CONFIGURED_MESSAGE, getSupabaseAdmin } from "@/lib/supabase-admin";

type RouteParams = { params: Promise<{ id: string }> };

const UNAUTHORIZED_MESSAGE = "Sesi admin tidak valid. Silakan masuk kembali.";
const NOT_FOUND_MESSAGE = "RSVP tidak ditemukan. Mungkin sudah dihapus.";

/** Moderasi: `{ isVisible: boolean }` atau `{ clearWish: true }`. */
export async function PATCH(request: Request, { params }: RouteParams) {
  if (!(await isAdminRequest())) return errorResponse(UNAUTHORIZED_MESSAGE, 401);

  const { id } = await params;
  if (!isUuid(id)) return errorResponse(NOT_FOUND_MESSAGE, 404);

  const parsed = await readJsonBody(request);
  if (!parsed.ok) return parsed.response;

  const body =
    typeof parsed.body === "object" && parsed.body !== null
      ? (parsed.body as Record<string, unknown>)
      : {};

  const hasVisibility = typeof body.isVisible === "boolean";
  const hasClearWish = body.clearWish === true;

  // Tepat satu aksi per permintaan, supaya maksud pemanggil tidak ambigu.
  if (hasVisibility === hasClearWish) {
    return errorResponse("Kirim tepat satu aksi: isVisible atau clearWish.", 400);
  }

  const changes = hasClearWish ? { wish_message: null } : { is_visible: body.isVisible as boolean };

  const supabase = getSupabaseAdmin();
  if (!supabase) return errorResponse(SUPABASE_NOT_CONFIGURED_MESSAGE, 503);

  const { data, error } = await supabase
    .from("rsvps")
    .update(changes)
    .eq("id", id)
    .select(RSVP_COLUMNS)
    .maybeSingle();

  if (error) {
    console.error("PATCH /api/admin/rsvps/[id] gagal:", error.message);
    return errorResponse("Perubahan belum berhasil disimpan.", 500);
  }
  if (!data) return errorResponse(NOT_FOUND_MESSAGE, 404);

  return jsonResponse({ rsvp: data });
}

/** Menghapus satu baris RSVP beserta ucapannya. */
export async function DELETE(_request: Request, { params }: RouteParams) {
  if (!(await isAdminRequest())) return errorResponse(UNAUTHORIZED_MESSAGE, 401);

  const { id } = await params;
  if (!isUuid(id)) return errorResponse(NOT_FOUND_MESSAGE, 404);

  const supabase = getSupabaseAdmin();
  if (!supabase) return errorResponse(SUPABASE_NOT_CONFIGURED_MESSAGE, 503);

  const { data, error } = await supabase.from("rsvps").delete().eq("id", id).select("id");

  if (error) {
    console.error("DELETE /api/admin/rsvps/[id] gagal:", error.message);
    return errorResponse("RSVP belum berhasil dihapus.", 500);
  }
  if (!data || data.length === 0) return errorResponse(NOT_FOUND_MESSAGE, 404);

  return jsonResponse({ ok: true });
}
