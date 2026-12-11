"use client";

import { CircleAlert, Lock } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { AnimatedButton, type ButtonStatus } from "@/components/ui/AnimatedButton";
import { NETWORK_ERROR_MESSAGE, errorMessageFrom, hardNavigate, readJson } from "@/lib/utils";

export function LoginForm() {
  const [passcode, setPasscode] = useState("");
  const [status, setStatus] = useState<ButtonStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const inputId = useId();
  const errorId = useId();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status !== "idle") return;

    if (passcode.length === 0) {
      setError("Mohon isi passcode.");
      return;
    }

    setError(null);
    setStatus("loading");

    let response: Response;
    try {
      response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode }),
      });
    } catch {
      setStatus("idle");
      setError(NETWORK_ERROR_MESSAGE);
      return;
    }

    if (!response.ok) {
      const data = await readJson(response);
      setStatus("idle");
      setError(errorMessageFrom(data, "Tidak dapat masuk. Silakan coba lagi."));
      return;
    }

    setStatus("success");
    // Muat ulang penuh: lihat alasan di hardNavigate.
    hardNavigate("/admin");
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="w-full">
      <label htmlFor={inputId} className="block text-sm font-semibold text-ink">
        Passcode
      </label>
      <input
        id={inputId}
        name="passcode"
        type="password"
        value={passcode}
        onChange={(event) => setPasscode(event.target.value)}
        autoComplete="current-password"
        autoFocus
        required
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className="mt-2 w-full rounded-2xl border border-creme bg-white/70 px-4 py-3 text-base text-ink transition-colors focus:border-cabernet focus:outline-none focus:ring-2 focus:ring-cabernet/20"
      />

      <AnimatedButton type="submit" status={status} className="mt-6 w-full">
        <Lock className="h-4 w-4" aria-hidden="true" />
        Masuk
      </AnimatedButton>

      <div className="mt-3 min-h-6 text-sm" aria-live="polite">
        {error ? (
          <p id={errorId} className="flex items-start justify-center gap-2 font-medium text-cabernet">
            <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </p>
        ) : null}
      </div>
    </form>
  );
}
