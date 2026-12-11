import "server-only";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" } as const;

export function jsonResponse(data: unknown, status = 200): Response {
  return Response.json(data, { status, headers: NO_STORE_HEADERS });
}

export function errorResponse(message: string, status: number): Response {
  return Response.json({ error: message }, { status, headers: NO_STORE_HEADERS });
}

const MAX_BODY_LENGTH = 10_000;

export type JsonBodyResult = { ok: true; body: unknown } | { ok: false; response: Response };

/** Membaca body JSON dengan batas ukuran, tanpa melempar galat. */
export async function readJsonBody(request: Request): Promise<JsonBodyResult> {
  let text: string;
  try {
    text = await request.text();
  } catch {
    return { ok: false, response: errorResponse("Permintaan tidak dapat dibaca.", 400) };
  }

  if (text.length > MAX_BODY_LENGTH) {
    return { ok: false, response: errorResponse("Data yang dikirim terlalu besar.", 413) };
  }

  try {
    return { ok: true, body: JSON.parse(text) as unknown };
  } catch {
    return { ok: false, response: errorResponse("Format data tidak valid.", 400) };
  }
}
