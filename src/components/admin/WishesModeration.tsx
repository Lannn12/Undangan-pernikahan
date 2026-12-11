"use client";

import { Eye, EyeOff, Trash2 } from "lucide-react";
import { AttendanceBadge } from "@/components/ui/AttendanceBadge";
import { ShimmerSkeleton } from "@/components/ui/ShimmerSkeleton";
import type { RsvpRow } from "@/lib/rsvp";
import { cn, formatDateTimeWita, getInitials } from "@/lib/utils";

type WishesModerationProps = {
  rows: RsvpRow[];
  loading: boolean;
  /** id baris yang sedang diproses, untuk mengunci tombolnya. */
  pendingIds: ReadonlySet<string>;
  onToggleVisibility: (row: RsvpRow) => void;
  onRequestClearWish: (row: RsvpRow) => void;
};

const ACTION_BUTTON_CLASSES =
  "inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3 text-[13px] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50";

export function WishesModeration({
  rows,
  loading,
  pendingIds,
  onToggleVisibility,
  onRequestClearWish,
}: WishesModerationProps) {
  const wishes = rows.filter((row) => row.wish_message !== null);
  const hiddenCount = wishes.filter((row) => !row.is_visible).length;

  return (
    <section aria-label="Moderasi ucapan">
      <p className="min-h-5 text-sm text-ink/80" aria-live="polite">
        {loading
          ? ""
          : `${wishes.length} ucapan masuk, ${hiddenCount} di antaranya disembunyikan dari undangan`}
      </p>

      {loading ? (
        <div className="mt-3 space-y-3" aria-busy="true">
          <span className="sr-only">Memuat ucapan</span>
          {[0, 1, 2].map((item) => (
            <ShimmerSkeleton key={item} className="h-32 w-full rounded-3xl" />
          ))}
        </div>
      ) : wishes.length === 0 ? (
        <p className="mt-3 rounded-3xl border border-dashed border-winterscape bg-canvas p-8 text-center text-sm text-ink/85">
          Belum ada ucapan yang masuk.
        </p>
      ) : (
        <ul className="mt-3 grid gap-3 lg:grid-cols-2">
          {wishes.map((row) => {
            const pending = pendingIds.has(row.id);

            return (
              <li
                key={row.id}
                className={cn(
                  "flex flex-col rounded-3xl border bg-canvas p-5 shadow-sm transition-colors",
                  row.is_visible ? "border-creme" : "border-dashed border-winterscape bg-creme/30",
                )}
              >
                <div className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-cabernet text-sm font-semibold text-canvas"
                  >
                    {getInitials(row.guest_name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <h3 className="min-w-0 break-words text-sm font-semibold text-ink">
                        {row.guest_name}
                      </h3>
                      <AttendanceBadge attendance={row.attendance} />
                    </div>
                    <p className="mt-0.5 text-xs text-ink/70">
                      <time dateTime={row.created_at}>{formatDateTimeWita(row.created_at)}</time>
                    </p>
                  </div>
                </div>

                <p className="mt-3 flex-1 whitespace-pre-line break-words text-sm leading-relaxed text-ink/90">
                  {row.wish_message}
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-creme pt-4">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold text-ink",
                      row.is_visible ? "bg-foliage/20" : "bg-winterscape/40",
                    )}
                  >
                    {row.is_visible ? (
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    {row.is_visible ? "Ditampilkan" : "Disembunyikan"}
                  </span>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      className={cn(
                        ACTION_BUTTON_CLASSES,
                        "border-creme bg-canvas text-ink hover:border-cabernet/40",
                      )}
                      disabled={pending}
                      aria-pressed={row.is_visible}
                      aria-label={`${row.is_visible ? "Sembunyikan" : "Tampilkan"} ucapan ${row.guest_name}`}
                      onClick={() => onToggleVisibility(row)}
                    >
                      {row.is_visible ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                      {row.is_visible ? "Sembunyikan" : "Tampilkan"}
                    </button>
                    <button
                      type="button"
                      className={cn(
                        ACTION_BUTTON_CLASSES,
                        "border-cabernet/30 text-cabernet hover:border-cabernet/60 hover:bg-cabernet/5",
                      )}
                      disabled={pending}
                      aria-label={`Hapus ucapan ${row.guest_name}`}
                      onClick={() => onRequestClearWish(row)}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                      Hapus Ucapan
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
