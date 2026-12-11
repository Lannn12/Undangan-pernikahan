import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { ShimmerSkeleton } from "@/components/ui/ShimmerSkeleton";
import { isAdminRequest } from "@/lib/admin-session";

export const metadata: Metadata = {
  title: "Dashboard Admin",
};

export default function AdminPage() {
  return (
    // Cookie sesi baru bisa dibaca saat ada permintaan, jadi pemeriksaan
    // dilakukan di dalam Suspense dan kerangka halaman menjadi shell statis.
    <Suspense fallback={<AdminFallback />}>
      <AdminGate />
    </Suspense>
  );
}

async function AdminGate() {
  if (!(await isAdminRequest())) {
    redirect("/admin/login");
  }

  // Dashboard tidak membawa data apa pun; seluruh data diambil dari
  // /api/admin/*, yang memeriksa ulang cookie sesi di setiap permintaan.
  return <AdminDashboard />;
}

function AdminFallback() {
  return (
    <div className="min-h-screen bg-canvas" aria-busy="true">
      <span className="sr-only">Memuat dashboard admin</span>
      <div className="border-b border-creme">
        <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6">
          <ShimmerSkeleton className="h-3 w-32 rounded-full" />
          <ShimmerSkeleton className="mt-3 h-8 w-56 rounded-lg" />
        </div>
      </div>
      <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          {[0, 1, 2, 3].map((item) => (
            <ShimmerSkeleton key={item} className="h-40 w-full rounded-3xl" />
          ))}
        </div>
        <ShimmerSkeleton className="mt-8 h-[3.25rem] w-full rounded-full" />
        <div className="mt-6 space-y-3">
          {[0, 1, 2, 3].map((item) => (
            <ShimmerSkeleton key={item} className="h-16 w-full rounded-2xl" />
          ))}
        </div>
      </div>
    </div>
  );
}
