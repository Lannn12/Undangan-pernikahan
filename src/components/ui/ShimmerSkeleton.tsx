import { cn } from "@/lib/utils";

type ShimmerSkeletonProps = {
  className?: string;
};

/** Placeholder pemuatan bertema (Creme + kilau Background Base). */
export function ShimmerSkeleton({ className }: ShimmerSkeletonProps) {
  return <div aria-hidden="true" className={cn("shimmer-skeleton rounded-xl", className)} />;
}
