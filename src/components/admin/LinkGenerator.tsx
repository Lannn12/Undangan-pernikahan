"use client";

import { Check, Copy, Link2 } from "lucide-react";
import { useId, useState } from "react";
import { AnimatedButton } from "@/components/ui/AnimatedButton";
import { useHydrated, useTimedFlag } from "@/lib/hooks";
import { GUEST_NAME_MAX, normalizeGuestName } from "@/lib/rsvp";
import { copyText } from "@/lib/utils";

export function LinkGenerator() {
  const [name, setName] = useState("");
  const [copied, showCopied] = useTimedFlag(2000);
  const [copyFailed, setCopyFailed] = useState(false);
  const hydrated = useHydrated();
  const inputId = useId();
  const outputId = useId();

  const guestName = normalizeGuestName(name);
  const origin = hydrated ? window.location.origin : "";
  // URLSearchParams mengubah spasi menjadi "+", sesuai format ?to=Nama+Tamu.
  const link =
    guestName.length > 0 && origin.length > 0
      ? `${origin}/?${new URLSearchParams({ to: guestName }).toString()}`
      : "";

  async function handleCopy() {
    if (link.length === 0) return;
    const succeeded = await copyText(link);
    setCopyFailed(!succeeded);
    if (succeeded) showCopied();
  }

  return (
    <section aria-label="Pembuat tautan undangan" className="max-w-2xl">
      <div className="rounded-3xl border border-creme bg-canvas p-5 shadow-sm sm:p-6">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-cabernet/10 text-cabernet">
            <Link2 className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-2xl font-semibold leading-tight text-cabernet">
              Tautan Undangan Personal
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-ink/80">
              Ketik nama tamu, lalu salin tautannya untuk dikirim lewat WhatsApp. Nama akan muncul
              di halaman pembuka dan terisi otomatis di form RSVP.
            </p>
          </div>
        </div>

        <label htmlFor={inputId} className="mt-6 block text-sm font-semibold text-ink">
          Nama Tamu
        </label>
        <input
          id={inputId}
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={GUEST_NAME_MAX}
          placeholder="Contoh: Budi Santoso"
          autoComplete="off"
          className="mt-2 w-full rounded-2xl border border-creme bg-white/70 px-4 py-3 text-base text-ink placeholder:text-ink/55 transition-colors focus:border-cabernet focus:outline-none focus:ring-2 focus:ring-cabernet/20"
        />

        <label htmlFor={outputId} className="mt-5 block text-sm font-semibold text-ink">
          Tautan
        </label>
        <output
          id={outputId}
          htmlFor={inputId}
          className="mt-2 flex min-h-[3.25rem] w-full select-all items-center break-all rounded-2xl border border-dashed border-winterscape bg-creme/30 px-4 py-3 text-sm text-ink"
        >
          {link.length > 0 ? (
            link
          ) : (
            <span className="select-none text-ink/65">Tautan akan muncul di sini.</span>
          )}
        </output>

        <AnimatedButton
          variant={copied ? "success" : "primary"}
          className="mt-5 w-full sm:w-auto"
          disabled={link.length === 0}
          onClick={handleCopy}
        >
          {copied ? (
            <>
              <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
              Tersalin
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" aria-hidden="true" />
              Salin Tautan
            </>
          )}
        </AnimatedButton>

        <p className="mt-3 min-h-5 text-xs text-cabernet" role="status">
          {copyFailed && !copied
            ? "Tidak dapat menyalin otomatis. Blok tautan di atas lalu salin manual."
            : ""}
        </p>
      </div>
    </section>
  );
}
