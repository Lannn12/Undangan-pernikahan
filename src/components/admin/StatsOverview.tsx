import { MessageSquareHeart, UserCheck, UserX, Users, type LucideIcon } from "lucide-react";
import { ShimmerSkeleton } from "@/components/ui/ShimmerSkeleton";
import type { RsvpRow } from "@/lib/rsvp";

type StatsOverviewProps = {
  rows: RsvpRow[];
  loading: boolean;
};

type Stat = {
  label: string;
  hint: string;
  value: number;
  icon: LucideIcon;
  iconClassName: string;
};

const numberFormatter = new Intl.NumberFormat("id-ID");

export function StatsOverview({ rows, loading }: StatsOverviewProps) {
  const stats: Stat[] = [
    {
      label: "Total Responden",
      hint: "Jumlah pengisi form RSVP",
      value: rows.length,
      icon: Users,
      iconClassName: "bg-cabernet/10 text-cabernet",
    },
    {
      label: "Estimasi Tamu Hadir",
      hint: "Akumulasi opsi 1 Orang dan 2 Orang",
      value: rows.reduce((total, row) => total + row.guest_count, 0),
      icon: UserCheck,
      iconClassName: "bg-foliage/20 text-ink",
    },
    {
      label: "Tidak Datang",
      hint: "Responden yang berhalangan hadir",
      value: rows.filter((row) => row.attendance === "tidak_datang").length,
      icon: UserX,
      iconClassName: "bg-winterscape/40 text-ink",
    },
    {
      label: "Total Ucapan",
      hint: "Termasuk ucapan yang disembunyikan",
      value: rows.filter((row) => row.wish_message !== null).length,
      icon: MessageSquareHeart,
      iconClassName: "bg-creme text-cabernet",
    },
  ];

  return (
    <section aria-label="Ringkasan statistik">
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-3xl border border-creme bg-canvas p-4 shadow-sm sm:p-5"
            >
              <span
                className={`grid h-10 w-10 place-items-center rounded-full ${stat.iconClassName}`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <dt className="mt-4 text-sm font-semibold text-ink">{stat.label}</dt>
              <dd className="mt-1 flex h-10 items-center font-display text-4xl font-semibold tabular-nums leading-none text-cabernet">
                {loading ? (
                  <ShimmerSkeleton className="h-8 w-16 rounded-lg" />
                ) : (
                  numberFormatter.format(stat.value)
                )}
              </dd>
              <p className="mt-2 text-xs leading-snug text-ink/75">{stat.hint}</p>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
