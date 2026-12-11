"use client";

import { RsvpForm } from "@/components/invitation/RsvpForm";
import { SectionHeading } from "@/components/invitation/SectionHeading";
import { WishesFeed, useWishesFeed } from "@/components/invitation/WishesFeed";
import { RevealCard } from "@/components/ui/RevealCard";

type RsvpSectionProps = {
  defaultGuestName: string;
};

export function RsvpSection({ defaultGuestName }: RsvpSectionProps) {
  const feed = useWishesFeed();

  return (
    <section
      id="rsvp"
      aria-label="RSVP dan ucapan"
      className="scroll-mt-4 bg-creme/40 px-6 py-16 md:px-10 md:py-24"
    >
      <div className="mx-auto max-w-5xl">
        <RevealCard>
          <SectionHeading
            eyebrow="RSVP"
            title="Konfirmasi Kehadiran"
            description="Mohon konfirmasi kehadiran Anda agar kami dapat mempersiapkan segalanya dengan baik."
          />
        </RevealCard>

        <div className="mt-10 md:mt-14 lg:grid lg:grid-cols-12 lg:items-start lg:gap-10">
          <RevealCard className="md:mx-auto md:max-w-xl lg:col-span-5 lg:mx-0 lg:max-w-none lg:sticky lg:top-8">
            <RsvpForm defaultGuestName={defaultGuestName} onSubmitted={feed.upsertOwn} />
          </RevealCard>

          <RevealCard
            delay={0.08}
            className="mt-12 md:mx-auto md:max-w-xl lg:col-span-7 lg:mx-0 lg:mt-0 lg:max-w-none"
          >
            <WishesFeed feed={feed} />
          </RevealCard>
        </div>
      </div>
    </section>
  );
}
