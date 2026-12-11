import { isAdminRequest } from "@/lib/admin-session";
import { errorResponse, jsonResponse } from "@/lib/http";
import { RSVP_COLUMNS } from "@/lib/rsvp";
import { SUPABASE_NOT_CONFIGURED_MESSAGE, getSupabaseAdmin } from "@/lib/supabase-admin";

// Supabase membatasi 1000 baris per permintaan, jadi data diambil per halaman.
const PAGE_SIZE = 1000;
const MAX_PAGES = 10;

/** Semua baris RSVP untuk dashboard admin, tanpa kolom edit_token_hash. */
export async function GET() {
  if (!(await isAdminRequest())) {
    return errorResponse("Sesi admin tidak valid. Silakan masuk kembali.", 401);
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) return errorResponse(SUPABASE_NOT_CONFIGURED_MESSAGE, 503);

  const rows: unknown[] = [];

  for (let page = 0; page < MAX_PAGES; page += 1) {
    const from = page * PAGE_SIZE;
    const { data, error } = await supabase
      .from("rsvps")
      .select(RSVP_COLUMNS)
      .order("created_at", { ascending: false })
      .order("id", { ascending: true })
      .range(from, from + PAGE_SIZE - 1);

    if (error) {
      console.error("GET /api/admin/rsvps gagal:", error.message);
      return errorResponse("Data RSVP belum dapat dimuat.", 500);
    }

    const batch = data ?? [];
    rows.push(...batch);
    if (batch.length < PAGE_SIZE) break;
  }

  return jsonResponse({ rsvps: rows });
}
