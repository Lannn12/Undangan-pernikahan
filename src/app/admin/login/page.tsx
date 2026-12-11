import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LoginForm } from "@/components/admin/LoginForm";
import { isAdminRequest } from "@/lib/admin-session";

export const metadata: Metadata = {
  title: "Masuk Admin",
};

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-cabernet px-4 py-10">
      <div className="w-full max-w-sm rounded-3xl border border-creme bg-canvas p-7 shadow-2xl">
        <p className="text-center text-xs font-semibold uppercase tracking-[0.25em] text-cabernet/80">
          Dashboard Admin
        </p>
        <h1 className="mt-2 text-center font-display text-4xl font-semibold leading-tight text-cabernet">
          Argha &amp; Queensy
        </h1>
        <p className="mx-auto mt-3 max-w-[16rem] text-center text-sm leading-relaxed text-ink/80">
          Masukkan passcode untuk melihat data RSVP dan mengelola ucapan.
        </p>

        <div className="mt-7">
          <LoginForm />
        </div>
      </div>

      {/* Form tampil langsung; pengecekan sesi berjalan terpisah saat ada permintaan. */}
      <Suspense fallback={null}>
        <RedirectIfSignedIn />
      </Suspense>
    </main>
  );
}

async function RedirectIfSignedIn() {
  if (await isAdminRequest()) {
    redirect("/admin");
  }
  return null;
}
