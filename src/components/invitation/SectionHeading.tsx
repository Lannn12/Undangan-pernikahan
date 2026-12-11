import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  description?: string;
  className?: string;
};

export function SectionHeading({ eyebrow, title, description, className }: SectionHeadingProps) {
  return (
    <div className={cn("text-center", className)}>
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cabernet/80">{eyebrow}</p>
      <h2 className="mt-3 font-display text-4xl font-semibold leading-tight text-cabernet md:text-5xl">
        {title}
      </h2>
      <div aria-hidden="true" className="mx-auto mt-4 flex items-center justify-center gap-3">
        <span className="h-px w-12 bg-winterscape" />
        <span className="h-1.5 w-1.5 rotate-45 bg-foliage" />
        <span className="h-px w-12 bg-winterscape" />
      </div>
      {description ? (
        <p className="mx-auto mt-4 max-w-xs text-sm leading-relaxed text-ink/80 md:max-w-md md:text-base">
          {description}
        </p>
      ) : null}
    </div>
  );
}
