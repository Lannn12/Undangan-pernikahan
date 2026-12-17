"use client";

import { CircleAlert, Send } from "lucide-react";
import { useEffect, useId, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { AnimatedButton, type ButtonStatus } from "@/components/ui/AnimatedButton";
import {
  ATTENDANCE_OPTIONS,
  GUEST_NAME_MAX,
  WISH_MESSAGE_MAX,
  codePointLength,
  isSubmissionAttendance,
  normalizeGuestName,
  normalizeWishMessage,
  parseRsvpRow,
  type RsvpRow,
  type SubmissionAttendance,
} from "@/lib/rsvp";
import {
  clearStoredRsvp,
  getStoredRsvpServerSnapshot,
  getStoredRsvpSnapshot,
  saveStoredRsvp,
  subscribeStoredRsvp,
  type StoredRsvp,
} from "@/lib/rsvp-storage";
import { NETWORK_ERROR_MESSAGE, cn, errorMessageFrom, readJson } from "@/lib/utils";

type RsvpFormProps = {
  /** Nama dari parameter ?to=, atau string kosong. */
  defaultGuestName: string;
  onSubmitted: (row: RsvpRow) => void;
};

type SubmitResult =
  | { ok: true; rsvp: RsvpRow; editToken: string | null }
  | { ok: false; status: number; error: string };

const FIELD_CLASSES =
  "w-full rounded-2xl border border-creme bg-white/70 px-4 py-3 text-base text-ink placeholder:text-ink/55 transition-colors focus:border-cabernet focus:outline-none focus:ring-2 focus:ring-cabernet/20";

const LABEL_CLASSES = "block text-sm font-semibold text-ink";

async function sendRsvp(method: "POST" | "PATCH", payload: Record<string, unknown>): Promise<SubmitResult> {
  let response: Response;
  try {
    response = await fetch("/api/rsvp", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    return { ok: false, status: 0, error: NETWORK_ERROR_MESSAGE };
  }

  const data = await readJson(response);
  if (!response.ok) {
    return {
      ok: false,
      status: response.status,
      error: errorMessageFrom(data, "RSVP belum berhasil dikirim. Silakan coba lagi."),
    };
  }

  const record = typeof data === "object" && data !== null ? (data as Record<string, unknown>) : {};
  const rsvp = parseRsvpRow(record.rsvp);
  if (!rsvp) {
    return { ok: false, status: 502, error: "Respons server tidak dikenali. Silakan coba lagi." };
  }

  return {
    ok: true,
    rsvp,
    editToken: typeof record.editToken === "string" ? record.editToken : null,
  };
}

export function RsvpForm({ defaultGuestName, onSubmitted }: RsvpFormProps) {
  // undefined selama render server dan hydration; setelah itu null atau data tersimpan.
  const stored = useSyncExternalStore(
    subscribeStoredRsvp,
    getStoredRsvpSnapshot,
    getStoredRsvpServerSnapshot,
  );
  const ready = stored !== undefined;

  return (
    // Kunci berganti sekali setelah hydration, sehingga nilai awal form diambil
    // dari jawaban tersimpan tanpa perlu menyalin state di dalam effect.
    <RsvpFormFields
      key={ready ? "ready" : "pending"}
      ready={ready}
      stored={stored ?? null}
      defaultGuestName={defaultGuestName}
      onSubmitted={onSubmitted}
    />
  );
}

type RsvpFormFieldsProps = RsvpFormProps & {
  ready: boolean;
  stored: StoredRsvp | null;
};

function RsvpFormFields({ ready, stored, defaultGuestName, onSubmitted }: RsvpFormFieldsProps) {
  const [guestName, setGuestName] = useState(stored?.guestName ?? defaultGuestName);
  const [attendance, setAttendance] = useState<SubmissionAttendance | null>(
    stored && isSubmissionAttendance(stored.attendance) ? stored.attendance : null,
  );
  const [wishMessage, setWishMessage] = useState(stored?.wishMessage ?? "");
  const [status, setStatus] = useState<ButtonStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  const nameId = useId();
  const wishId = useId();
  const counterId = useId();
  const groupLabelId = useId();
  const errorId = useId();
  const successTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    return () => window.clearTimeout(successTimer.current);
  }, []);

  const wishLength = codePointLength(wishMessage);
  const hasStored = stored !== null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready || status !== "idle") return;

    const honeypot = new FormData(event.currentTarget).get("website");
    const name = normalizeGuestName(guestName);
    const wish = normalizeWishMessage(wishMessage);

    if (name.length === 0) {
      setError("Mohon isi nama Anda.");
      return;
    }
    if (attendance === null) {
      setError("Mohon pilih salah satu konfirmasi kehadiran.");
      return;
    }
    if (codePointLength(wish) > WISH_MESSAGE_MAX) {
      setError(`Ucapan maksimal ${WISH_MESSAGE_MAX} karakter.`);
      return;
    }

    setError(null);
    setStatus("loading");

    const fields = {
      guestName: name,
      attendance,
      wishMessage: wish,
      website: typeof honeypot === "string" ? honeypot : "",
    };

    let editToken = stored?.editToken ?? null;
    let result = stored
      ? await sendRsvp("PATCH", { ...fields, id: stored.id, editToken: stored.editToken })
      : await sendRsvp("POST", fields);

    // Baris sudah dihapus admin atau token tidak cocok: buat RSVP baru.
    if (stored && !result.ok && result.status === 404) {
      clearStoredRsvp();
      editToken = null;
      result = await sendRsvp("POST", fields);
    }

    if (!result.ok) {
      setStatus("idle");
      setError(result.error);
      return;
    }

    const nextToken = result.editToken ?? editToken;
    if (nextToken) {
      saveStoredRsvp({
        id: result.rsvp.id,
        editToken: nextToken,
        guestName: result.rsvp.guest_name,
        attendance: result.rsvp.attendance,
        wishMessage: result.rsvp.wish_message ?? "",
      });
    }

    setGuestName(result.rsvp.guest_name);
    setWishMessage(result.rsvp.wish_message ?? "");
    onSubmitted(result.rsvp);
    setStatus("success");
    window.clearTimeout(successTimer.current);
    successTimer.current = window.setTimeout(() => setStatus("idle"), 2000);
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-describedby={error ? errorId : undefined}
      className="rounded-3xl border border-creme bg-canvas p-6 shadow-sm"
    >
      <div>
        <label htmlFor={nameId} className={LABEL_CLASSES}>
          Dari Siapa
        </label>
        <input
          id={nameId}
          name="guestName"
          type="text"
          value={guestName}
          onChange={(event) => setGuestName(event.target.value)}
          maxLength={GUEST_NAME_MAX}
          autoComplete="name"
          placeholder="Nama Anda"
          required
          className={cn(FIELD_CLASSES, "mt-2")}
        />
      </div>

      <div className="mt-6">
        <p id={groupLabelId} className={LABEL_CLASSES}>
          Konfirmasi Kehadiran
        </p>
        <div role="radiogroup" aria-labelledby={groupLabelId} className="mt-2 grid gap-2.5">
          {ATTENDANCE_OPTIONS.map((option) => (
            <label key={option.value} className="relative block cursor-pointer">
              <input
                type="radio"
                name="attendance"
                value={option.value}
                checked={attendance === option.value}
                onChange={() => setAttendance(option.value)}
                className="peer sr-only"
              />
              <span className="flex min-h-[3.75rem] items-center gap-3 rounded-2xl border border-creme bg-white/70 px-4 py-3 transition duration-200 peer-checked:border-cabernet peer-checked:bg-cabernet/5 peer-checked:shadow-sm peer-focus-visible:ring-2 peer-focus-visible:ring-cabernet/40 peer-checked:[&_.radio-dot]:scale-100 peer-checked:[&_.radio-ring]:border-cabernet">
                <span className="radio-ring grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 border-winterscape transition-colors">
                  <span className="radio-dot h-2.5 w-2.5 scale-0 rounded-full bg-cabernet transition-transform duration-200" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-ink">{option.label}</span>
                  <span className="block text-xs text-ink/75">{option.description}</span>
                </span>
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className="mt-6">
        <div className="flex items-baseline justify-between gap-3">
          <label htmlFor={wishId} className={LABEL_CLASSES}>
            Kata-kata Ucapan
            <span className="ml-1.5 font-normal text-ink/70">(opsional)</span>
          </label>
          <span id={counterId} className="shrink-0 text-xs tabular-nums text-ink/70">
            {wishLength}/{WISH_MESSAGE_MAX}
          </span>
        </div>
        <textarea
          id={wishId}
          name="wishMessage"
          value={wishMessage}
          onChange={(event) => setWishMessage(event.target.value)}
          maxLength={WISH_MESSAGE_MAX}
          rows={4}
          placeholder="Tuliskan doa dan ucapan selamat untuk kedua mempelai"
          aria-describedby={counterId}
          className={cn(FIELD_CLASSES, "mt-2 resize-none leading-relaxed")}
        />
      </div>

      {/* Honeypot: tersembunyi dari manusia, biasanya diisi oleh bot. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>

      <AnimatedButton
        type="submit"
        sheen
        status={status}
        disabled={!ready}
        className="mt-7 w-full"
      >
        <Send className="h-4 w-4" aria-hidden="true" />
        {hasStored ? "Perbarui RSVP" : "Kirim RSVP"}
      </AnimatedButton>

      <div className="mt-3 min-h-10 text-center text-sm" aria-live="polite">
        {error ? (
          <p id={errorId} className="flex items-start justify-center gap-2 font-medium text-cabernet">
            <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </p>
        ) : hasStored ? (
          <p className="text-ink/80">
            Terima kasih, RSVP Anda sudah kami terima. Anda dapat memperbaruinya kapan saja dari
            perangkat ini.
          </p>
        ) : null}
      </div>
    </form>
  );
}
