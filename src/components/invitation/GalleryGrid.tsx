"use client";

import Image from "next/image";
import { useCallback, useState } from "react";
import { Lightbox } from "@/components/invitation/Lightbox";
import { SectionHeading } from "@/components/invitation/SectionHeading";
import { RevealCard } from "@/components/ui/RevealCard";
import { ShimmerSkeleton } from "@/components/ui/ShimmerSkeleton";
import { gallery } from "@/lib/content";
import { cn } from "@/lib/utils";

export function GalleryGrid() {
  const [loaded, setLoaded] = useState<ReadonlySet<string>>(() => new Set());
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const markLoaded = useCallback((src: string) => {
    setLoaded((current) => {
      if (current.has(src)) return current;
      const next = new Set(current);
      next.add(src);
      return next;
    });
  }, []);

  const closeLightbox = useCallback(() => setActiveIndex(null), []);

  return (
    <section
      id="galeri"
      aria-label="Galeri foto"
      className="scroll-mt-4 bg-creme/40 px-5 py-16 md:px-10 md:py-24"
    >
      <div className="mx-auto max-w-6xl">
        <RevealCard>
          <SectionHeading eyebrow="Galeri" title="Momen Kami" />
        </RevealCard>

        <div className="mt-10 columns-2 gap-3 md:mt-14 md:columns-3 md:gap-4 lg:columns-4">
          {gallery.map((photo, index) => {
            const isLoaded = loaded.has(photo.src);

            return (
              <RevealCard
                key={photo.src}
                delay={(index % 2) * 0.08}
                className="mb-3 break-inside-avoid md:mb-4"
              >
                <button
                  type="button"
                  aria-label={`Buka ${photo.alt} dalam ukuran penuh`}
                  onClick={() => setActiveIndex(index)}
                  className="group relative block w-full overflow-hidden rounded-2xl border border-creme bg-creme/50 shadow-sm transition duration-300 ease-out hover:-translate-y-1.5 hover:border-cabernet/40 hover:shadow-xl active:scale-[0.98]"
                  // Rasio dikunci dari dimensi asli agar tidak terjadi layout shift.
                  style={{ aspectRatio: `${photo.width} / ${photo.height}` }}
                >
                  {!isLoaded && <ShimmerSkeleton className="absolute inset-0 rounded-none" />}
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    width={photo.width}
                    height={photo.height}
                    sizes="(max-width: 767px) 50vw, (max-width: 1023px) 33vw, 280px"
                    onLoad={() => markLoaded(photo.src)}
                    onError={() => markLoaded(photo.src)}
                    className={cn(
                      "h-full w-full object-cover transition duration-500 ease-out group-hover:scale-105",
                      isLoaded ? "opacity-100" : "opacity-0",
                    )}
                  />
                </button>
              </RevealCard>
            );
          })}
        </div>
      </div>

      <Lightbox
        photos={gallery}
        index={activeIndex}
        onChange={setActiveIndex}
        onClose={closeLightbox}
      />
    </section>
  );
}
