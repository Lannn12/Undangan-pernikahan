"use client";

import { MotionConfig } from "framer-motion";
import { CircleAlert, LogOut, RefreshCw, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { GuestTable } from "@/components/admin/GuestTable";
import { LinkGenerator } from "@/components/admin/LinkGenerator";
import { StatsOverview } from "@/components/admin/StatsOverview";
import { WishesModeration } from "@/components/admin/WishesModeration";
import { AnimatedButton } from "@/components/ui/AnimatedButton";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { parseList, parseRsvpRow, type RsvpRow } from "@/lib/rsvp";
import { NETWORK_ERROR_MESSAGE, cn, errorMessageFrom, hardNavigate, readJson } from "@/lib/utils";

type TabId = "tamu" | "ucapan" | "tautan";

const TABS: ReadonlyArray<{ id: TabId; label: string }> = [
  { id: "tamu", label: "Daftar Tamu" },
  { id: "ucapan", label: "Moderasi Ucapan" },
  { id: "tautan", label: "Link Generator" },
];

type LoadStatus = "loading" | "ready" | "error";

type PendingDialog = { kind: "delete"; row: RsvpRow } | { kind: "clearWish"; row: RsvpRow } | null;

type ApiResult = { ok: true; data: unknown } | { ok: false; status: number; error: string };

const LOGIN_PATH = "/admin/login";

async function callApi(path: string, init: RequestInit, fallbackError: string): Promise<ApiResult> {
  let response: Response;
  try {
    response = await fetch(path, { ...init, cache: "no-store" });
  } catch {
    return { ok: false, status: 0, error: NETWORK_ERROR_MESSAGE };
  }

  const data = await readJson(response);
  if (!response.ok) {
    return { ok: false, status: response.status, error: errorMessageFrom(data, fallbackError) };
  }
  return { ok: true, data };
}

function jsonRequest(method: "PATCH" | "DELETE" | "POST", body?: unknown): RequestInit {
  return body === undefined
    ? { method }
    : { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
}

export function AdminDashboard() {
  const [rows, setRows] = useState<RsvpRow[]>([]);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>("tamu");
  const [pendingIds, setPendingIds] = useState<ReadonlySet<string>>(() => new Set());
  const [dialog, setDialog] = useState<PendingDialog>(null);
  const [dialogBusy, setDialogBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const tabRefs = useRef<Partial<Record<TabId, HTMLButtonElement | null>>>({});
  const requestSeq = useRef(0);

  /** Sesi kedaluwarsa atau dicabut: kembali ke halaman login. */
  const handleUnauthorized = useCallback((result: ApiResult): boolean => {
    if (result.ok || result.status !== 401) return false;
    hardNavigate(LOGIN_PATH);
    return true;
  }, []);

  const applyLoadResult = useCallback(
    (result: ApiResult) => {
      if (handleUnauthorized(result)) return;

      setRefreshing(false);

      if (!result.ok) {
        setLoadError(result.error);
        setStatus((current) => (current === "ready" ? current : "error"));
        return;
      }

      const record =
        typeof result.data === "object" && result.data !== null
          ? (result.data as Record<string, unknown>)
          : {};
      setRows(parseList(record.rsvps, parseRsvpRow));
      setLoadError(null);
      setStatus("ready");
    },
    [handleUnauthorized],
  );

  // State hanya diubah dari callback hasil fetch, bukan langsung di badan effect.
  const startLoad = useCallback(() => {
    requestSeq.current += 1;
    const seq = requestSeq.current;

    void callApi("/api/admin/rsvps", { method: "GET" }, "Data RSVP belum dapat dimuat.").then(
      (result) => {
        // Abaikan hasil yang sudah digantikan permintaan lebih baru atau setelah unmount.
        if (seq === requestSeq.current) applyLoadResult(result);
      },
    );
  }, [applyLoadResult]);

  useEffect(() => {
    startLoad();
    return () => {
      requestSeq.current += 1;
    };
  }, [startLoad]);

  function handleRefresh() {
    if (refreshing) return;
    setRefreshing(true);
    setNotice(null);
    if (status === "error") setStatus("loading");
    startLoad();
  }

  const setPending = useCallback((id: string, pending: boolean) => {
    setPendingIds((current) => {
      const next = new Set(current);
      if (pending) next.add(id);
      else next.delete(id);
      return next;
    });
  }, []);

  const replaceRow = useCallback((row: RsvpRow) => {
    setRows((current) => current.map((entry) => (entry.id === row.id ? row : entry)));
  }, []);

  /** Mengirim perubahan moderasi dengan pembaruan optimistis yang dibatalkan bila gagal. */
  async function moderate(
    original: RsvpRow,
    optimistic: RsvpRow,
    body: Record<string, unknown>,
    fallbackError: string,
  ) {
    setNotice(null);
    setPending(original.id, true);
    replaceRow(optimistic);

    const result = await callApi(
      `/api/admin/rsvps/${original.id}`,
      jsonRequest("PATCH", body),
      fallbackError,
    );

    setPending(original.id, false);
    if (handleUnauthorized(result)) return;

    if (!result.ok) {
      if (result.status === 404) {
        // Baris sudah tidak ada di server: buang dari daftar.
        setRows((current) => current.filter((entry) => entry.id !== original.id));
      } else {
        replaceRow(original);
      }
      setNotice(result.error);
      return;
    }

    const record =
      typeof result.data === "object" && result.data !== null
        ? (result.data as Record<string, unknown>)
        : {};
    const saved = parseRsvpRow(record.rsvp);
    if (saved) replaceRow(saved);
  }

  function handleToggleVisibility(row: RsvpRow) {
    const isVisible = !row.is_visible;
    void moderate(
      row,
      { ...row, is_visible: isVisible },
      { isVisible },
      "Status ucapan belum berhasil diubah.",
    );
  }

  async function handleConfirmDialog() {
    if (!dialog || dialogBusy) return;

    if (dialog.kind === "clearWish") {
      const { row } = dialog;
      setDialog(null);
      await moderate(
        row,
        { ...row, wish_message: null },
        { clearWish: true },
        "Ucapan belum berhasil dihapus.",
      );
      return;
    }

    const { row } = dialog;
    setNotice(null);
    setDialogBusy(true);
    setPending(row.id, true);

    const result = await callApi(
      `/api/admin/rsvps/${row.id}`,
      jsonRequest("DELETE"),
      "RSVP belum berhasil dihapus.",
    );

    setPending(row.id, false);
    setDialogBusy(false);
    setDialog(null);
    if (handleUnauthorized(result)) return;

    // 404 berarti baris sudah terhapus sebelumnya; hasil akhirnya sama.
    if (result.ok || result.status === 404) {
      setRows((current) => current.filter((entry) => entry.id !== row.id));
      return;
    }
    setNotice(result.error);
  }

  const closeDialog = useCallback(() => setDialog(null), []);

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    await callApi("/api/admin/logout", jsonRequest("POST"), "Gagal keluar.");
    // Muat ulang penuh supaya tidak ada data tamu yang tersisa di memori halaman.
    hardNavigate(LOGIN_PATH);
  }

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const currentIndex = TABS.findIndex((tab) => tab.id === activeTab);
    let nextIndex: number;

    if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % TABS.length;
    else if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + TABS.length) % TABS.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = TABS.length - 1;
    else return;

    event.preventDefault();
    const next = TABS[nextIndex];
    setActiveTab(next.id);
    tabRefs.current[next.id]?.focus();
  }

  const loading = status === "loading";

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-canvas text-ink">
        <header className="border-b border-creme bg-canvas">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-cabernet/80">
                Dashboard Admin
              </p>
              <h1 className="mt-1 font-display text-3xl font-semibold leading-tight text-cabernet">
                Argha &amp; Queensy
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <AnimatedButton
                variant="outline"
                size="sm"
                status={refreshing ? "loading" : "idle"}
                disabled={loading}
                onClick={handleRefresh}
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Muat Ulang
              </AnimatedButton>
              <AnimatedButton
                variant="ghost"
                size="sm"
                status={loggingOut ? "loading" : "idle"}
                onClick={handleLogout}
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Keluar
              </AnimatedButton>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6">
          <div aria-live="assertive">
            {notice ? (
              <div className="mb-5 flex items-start gap-3 rounded-2xl border border-cabernet/30 bg-cabernet/5 px-4 py-3 text-sm text-cabernet">
                <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <p className="min-w-0 flex-1 font-medium">{notice}</p>
                <button
                  type="button"
                  aria-label="Tutup pemberitahuan"
                  className="-m-1 grid h-7 w-7 shrink-0 place-items-center rounded-full hover:bg-cabernet/10"
                  onClick={() => setNotice(null)}
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ) : null}
          </div>

          {status === "error" ? (
            <div className="rounded-3xl border border-creme bg-canvas p-8 text-center shadow-sm">
              <p className="font-display text-2xl font-semibold text-cabernet">
                Data belum dapat dimuat
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink/85">
                {loadError}
              </p>
              <AnimatedButton variant="primary" size="sm" className="mt-5" onClick={handleRefresh}>
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Coba Lagi
              </AnimatedButton>
            </div>
          ) : (
            <>
              {loadError ? (
                <p className="mb-5 rounded-2xl border border-winterscape bg-winterscape/20 px-4 py-3 text-sm text-ink">
                  Pemuatan ulang gagal, data di bawah mungkin belum yang terbaru. {loadError}
                </p>
              ) : null}

              <StatsOverview rows={rows} loading={loading} />

              <div
                role="tablist"
                aria-label="Bagian dashboard"
                className="mt-8 flex gap-1 overflow-x-auto rounded-full border border-creme bg-creme/40 p-1"
              >
                {TABS.map((tab) => {
                  const selected = tab.id === activeTab;
                  return (
                    <button
                      key={tab.id}
                      ref={(element) => {
                        tabRefs.current[tab.id] = element;
                      }}
                      type="button"
                      role="tab"
                      id={`tab-${tab.id}`}
                      aria-selected={selected}
                      aria-controls={`panel-${tab.id}`}
                      tabIndex={selected ? 0 : -1}
                      onClick={() => setActiveTab(tab.id)}
                      onKeyDown={handleTabKeyDown}
                      className={cn(
                        "min-h-11 flex-1 whitespace-nowrap rounded-full px-4 text-sm font-semibold transition-colors",
                        selected
                          ? "bg-cabernet text-canvas shadow-sm"
                          : "text-ink hover:bg-canvas/70",
                      )}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div
                role="tabpanel"
                id={`panel-${activeTab}`}
                aria-labelledby={`tab-${activeTab}`}
                tabIndex={0}
                className="mt-6 focus-visible:outline-offset-4"
              >
                {activeTab === "tamu" && (
                  <GuestTable
                    rows={rows}
                    loading={loading}
                    pendingIds={pendingIds}
                    onRequestDelete={(row) => setDialog({ kind: "delete", row })}
                  />
                )}
                {activeTab === "ucapan" && (
                  <WishesModeration
                    rows={rows}
                    loading={loading}
                    pendingIds={pendingIds}
                    onToggleVisibility={handleToggleVisibility}
                    onRequestClearWish={(row) => setDialog({ kind: "clearWish", row })}
                  />
                )}
                {activeTab === "tautan" && <LinkGenerator />}
              </div>
            </>
          )}
        </main>
      </div>

      <ConfirmDialog
        open={dialog !== null}
        title={dialog?.kind === "clearWish" ? "Hapus ucapan ini?" : "Hapus RSVP ini?"}
        description={
          dialog?.kind === "clearWish"
            ? `Ucapan dari ${dialog.row.guest_name} akan dihapus permanen. Konfirmasi kehadirannya tetap tersimpan.`
            : `RSVP dari ${dialog?.row.guest_name ?? "tamu ini"} beserta ucapannya akan dihapus permanen dan tidak lagi dihitung dalam statistik.`
        }
        confirmLabel={dialog?.kind === "clearWish" ? "Hapus Ucapan" : "Hapus RSVP"}
        busy={dialogBusy}
        onConfirm={() => {
          void handleConfirmDialog();
        }}
        onCancel={closeDialog}
      />
    </MotionConfig>
  );
}
