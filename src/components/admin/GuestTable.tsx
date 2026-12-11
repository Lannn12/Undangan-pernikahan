"use client";

import { Download, Search, Trash2 } from "lucide-react";
import { useId, useMemo, useState } from "react";
import { AnimatedButton } from "@/components/ui/AnimatedButton";
import { AttendanceBadge } from "@/components/ui/AttendanceBadge";
import { ShimmerSkeleton } from "@/components/ui/ShimmerSkeleton";
import { ATTENDANCE_LABEL, type Attendance, type RsvpRow } from "@/lib/rsvp";
import { cn, downloadTextFile, formatDateTimeWita, toCsv } from "@/lib/utils";

type GuestTableProps = {
  rows: RsvpRow[];
  loading: boolean;
  /** id baris yang sedang diproses, untuk mengunci tombolnya. */
  pendingIds: ReadonlySet<string>;
  onRequestDelete: (row: RsvpRow) => void;
};

type AttendanceFilter = "semua" | Attendance;

const FILTERS: ReadonlyArray<{ value: AttendanceFilter; label: string }> = [
  { value: "semua", label: "Semua" },
  { value: "1_orang", label: "1 Orang" },
  { value: "3_orang", label: "3 Orang" },
  { value: "tidak_datang", label: "Tidak Datang" },
];

const DELETE_BUTTON_CLASSES =
  "inline-flex min-h-10 items-center gap-1.5 rounded-full border border-cabernet/30 px-3 text-[13px] font-semibold text-cabernet transition-colors hover:border-cabernet/60 hover:bg-cabernet/5 disabled:cursor-not-allowed disabled:opacity-50";

export function GuestTable({ rows, loading, pendingIds, onRequestDelete }: GuestTableProps) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<AttendanceFilter>("semua");
  const searchId = useId();

  const filtered = useMemo(() => {
    const keyword = search.trim().toLocaleLowerCase("id-ID");
    return rows.filter((row) => {
      if (filter !== "semua" && row.attendance !== filter) return false;
      if (keyword.length === 0) return true;
      return row.guest_name.toLocaleLowerCase("id-ID").includes(keyword);
    });
  }, [rows, search, filter]);

  function handleExport() {
    const csv = toCsv(
      ["Nama Tamu", "Status Kehadiran", "Jumlah Orang", "Ucapan", "Ucapan Ditampilkan", "Waktu Konfirmasi"],
      filtered.map((row) => [
        row.guest_name,
        ATTENDANCE_LABEL[row.attendance],
        row.guest_count,
        row.wish_message ?? "",
        row.wish_message === null ? "" : row.is_visible ? "Ya" : "Tidak",
        formatDateTimeWita(row.created_at),
      ]),
    );
    downloadTextFile("rsvp-argha-queensy.csv", csv, "text/csv;charset=utf-8");
  }

  return (
    <section aria-label="Daftar tamu">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-xs">
          <label htmlFor={searchId} className="sr-only">
            Cari nama tamu
          </label>
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/60"
            aria-hidden="true"
          />
          <input
            id={searchId}
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari nama tamu"
            className="min-h-11 w-full rounded-full border border-creme bg-white/70 pl-11 pr-4 text-sm text-ink placeholder:text-ink/55 transition-colors focus:border-cabernet focus:outline-none focus:ring-2 focus:ring-cabernet/20"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Filter status kehadiran" className="flex flex-wrap gap-2">
            {FILTERS.map((option) => {
              const active = filter === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(option.value)}
                  className={cn(
                    "min-h-10 rounded-full border px-4 text-[13px] font-semibold transition-colors",
                    active
                      ? "border-cabernet bg-cabernet text-canvas"
                      : "border-creme bg-canvas text-ink hover:border-cabernet/40",
                  )}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
          <AnimatedButton
            variant="outline"
            size="sm"
            disabled={loading || filtered.length === 0}
            onClick={handleExport}
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Export CSV
          </AnimatedButton>
        </div>
      </div>

      <p className="mt-4 min-h-5 text-sm text-ink/80" aria-live="polite">
        {loading ? "" : `Menampilkan ${filtered.length} dari ${rows.length} responden`}
      </p>

      {loading ? (
        <div className="mt-3 space-y-3" aria-busy="true">
          <span className="sr-only">Memuat daftar tamu</span>
          {[0, 1, 2, 3, 4].map((item) => (
            <ShimmerSkeleton key={item} className="h-16 w-full rounded-2xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <p className="mt-3 rounded-3xl border border-dashed border-winterscape bg-canvas p-8 text-center text-sm text-ink/85">
          {rows.length === 0
            ? "Belum ada RSVP yang masuk."
            : "Tidak ada tamu yang cocok dengan pencarian atau filter ini."}
        </p>
      ) : (
        <>
          {/* Layar lebar: tabel. */}
          <div className="mt-3 hidden overflow-hidden rounded-3xl border border-creme bg-canvas shadow-sm md:block">
            <table className="w-full table-fixed border-collapse text-left text-sm">
              <thead className="bg-creme/50 text-xs uppercase tracking-wider text-ink">
                <tr>
                  <th scope="col" className="w-[36%] px-5 py-3 font-semibold">
                    Nama Tamu
                  </th>
                  <th scope="col" className="w-[18%] px-5 py-3 font-semibold">
                    Kehadiran
                  </th>
                  <th scope="col" className="w-[10%] px-5 py-3 text-right font-semibold">
                    Jumlah
                  </th>
                  <th scope="col" className="w-[21%] px-5 py-3 font-semibold">
                    Waktu Konfirmasi
                  </th>
                  <th scope="col" className="w-[15%] px-5 py-3 text-right font-semibold">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-creme">
                {filtered.map((row) => (
                  <tr key={row.id} className="align-middle">
                    <th scope="row" className="break-words px-5 py-3 font-semibold text-ink">
                      {row.guest_name}
                    </th>
                    <td className="px-5 py-3">
                      <AttendanceBadge attendance={row.attendance} />
                    </td>
                    <td className="px-5 py-3 text-right tabular-nums text-ink">{row.guest_count}</td>
                    <td className="px-5 py-3 text-ink/85">
                      <time dateTime={row.created_at}>{formatDateTimeWita(row.created_at)}</time>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        type="button"
                        className={DELETE_BUTTON_CLASSES}
                        disabled={pendingIds.has(row.id)}
                        onClick={() => onRequestDelete(row)}
                        aria-label={`Hapus RSVP ${row.guest_name}`}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                        Hapus RSVP
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile: kartu. */}
          <ul className="mt-3 space-y-3 md:hidden">
            {filtered.map((row) => (
              <li key={row.id} className="rounded-3xl border border-creme bg-canvas p-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="min-w-0 break-words text-sm font-semibold text-ink">
                    {row.guest_name}
                  </h3>
                  <AttendanceBadge attendance={row.attendance} />
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <dt className="text-ink/70">Jumlah orang</dt>
                    <dd className="mt-0.5 text-sm font-semibold tabular-nums text-ink">
                      {row.guest_count}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-ink/70">Waktu konfirmasi</dt>
                    <dd className="mt-0.5 text-sm text-ink">
                      <time dateTime={row.created_at}>{formatDateTimeWita(row.created_at)}</time>
                    </dd>
                  </div>
                </dl>
                <div className="mt-4 flex justify-end">
                  <button
                    type="button"
                    className={DELETE_BUTTON_CLASSES}
                    disabled={pendingIds.has(row.id)}
                    onClick={() => onRequestDelete(row)}
                    aria-label={`Hapus RSVP ${row.guest_name}`}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    Hapus RSVP
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
