import Image from "next/image";
import { SectionHeading } from "@/components/invitation/SectionHeading";
import { RevealCard } from "@/components/ui/RevealCard";
import { bride, groom, type Person } from "@/lib/content";

function PersonCard({ person }: { person: Person }) {
  return (
    <article className="text-center">
      <div className="mx-auto w-[72%] max-w-[18rem] rounded-t-[999px] border border-creme bg-canvas p-2 shadow-sm md:w-full md:max-w-[19rem] md:p-2.5">
        <div className="arch-frame relative aspect-[3/4] w-full bg-creme/50">
          <Image
            src={person.photo.src}
            alt={person.photo.alt}
            fill
            sizes="(max-width: 767px) 72vw, (max-width: 1023px) 260px, 304px"
            className="object-cover"
          />
        </div>
      </div>
      <p className="mt-6 text-xs font-semibold uppercase tracking-[0.3em] text-cabernet/80">
        {person.role}
      </p>
      <h3 className="mt-2 font-display text-3xl font-semibold leading-tight text-cabernet lg:text-4xl">
        {person.fullName}
      </h3>
      <p className="mx-auto mt-3 max-w-[19rem] text-sm leading-relaxed text-ink/85 md:max-w-[21rem]">
        {person.parents}
      </p>
    </article>
  );
}

export function CoupleSection() {
  return (
    <section
      id="mempelai"
      aria-label="Profil mempelai"
      className="scroll-mt-4 bg-creme/40 px-6 py-16 md:px-10 md:py-24"
    >
      <div className="mx-auto max-w-5xl">
        <RevealCard>
          <SectionHeading eyebrow="Mempelai" title="Dua Hati, Satu Janji" />
        </RevealCard>

        <div className="mt-10 md:mt-14 md:grid md:grid-cols-[1fr_auto_1fr] md:items-start md:gap-8 lg:gap-12">
          <RevealCard>
            <PersonCard person={groom} />
          </RevealCard>

          <RevealCard className="my-8 md:my-0 md:self-center">
            <p
              aria-hidden="true"
              className="text-center font-display text-5xl italic leading-none text-foliage md:text-6xl"
            >
              &amp;
            </p>
          </RevealCard>

          <RevealCard delay={0.08}>
            <PersonCard person={bride} />
          </RevealCard>
        </div>
      </div>
    </section>
  );
}
