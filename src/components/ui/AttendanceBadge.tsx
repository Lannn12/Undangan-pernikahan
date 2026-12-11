import type { Attendance } from "@/lib/rsvp";
import { ATTENDANCE_LABEL } from "@/lib/rsvp";
import { cn } from "@/lib/utils";

type AttendanceBadgeProps = {
  attendance: Attendance;
  className?: string;
};

/** Badge status kehadiran: Foliage untuk hadir, Winterscape untuk tidak datang. */
export function AttendanceBadge({ attendance, className }: AttendanceBadgeProps) {
  const attending = attendance !== "tidak_datang";

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold text-ink",
        attending ? "bg-foliage/20" : "bg-winterscape/40",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn("h-1.5 w-1.5 rounded-full", attending ? "bg-foliage" : "bg-cabernet/60")}
      />
      {ATTENDANCE_LABEL[attendance]}
    </span>
  );
}
