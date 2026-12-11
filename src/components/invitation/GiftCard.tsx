"use client";

import { Check, Copy, Gift } from "lucide-react";
import { useState } from "react";
import { SectionHeading } from "@/components/invitation/SectionHeading";
import { AnimatedButton } from "@/components/ui/AnimatedButton";
import { RevealCard } from "@/components/ui/RevealCard";
import { TiltCard } from "@/components/ui/TiltCard";
import { giftAccounts, type GiftAccount } from "@/lib/content";
import { useTimedFlag } from "@/lib/hooks";
import { copyText } from "@/lib/utils";

function AccountCard({ account }: { account: GiftAccount }) {
  const [copied, showCopied] = useTimedFlag(2000);
  const [copyFailed, setCopyFailed] = useState(false);

  async function handleCopy() {
    const succeeded = await copyText(account.number);
    setCopyFailed(!succeeded);
    if (succeeded) showCopied();
  }

  return (
    <TiltCard spotlightTone="light">
      <article className="relative overflow-hidden rounded-3xl border border-cabernet bg-cabernet p-6 text-creme shadow-lg transition-shadow duration-300 ease-out hover:shadow-xl md:p-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full border border-creme/15"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-6 -top-6 h-28 w-28 rounded-full border border-creme/15"
      />

      <div className="relative flex items-center justify-between gap-4">
        <p className="min-w-0 break-words text-sm font-semibold uppercase tracking-[0.2em] text-creme">
          {account.bank}
        </p>
        <Gift className="h-6 w-6 shrink-0 text-creme" aria-hidden="true" />
      </div>

      <p className="relative mt-8 text-xs uppercase tracking-[0.25em] text-creme/90">
        Nomor Rekening
      </p>
      <p className="relative mt-1 select-all break-all font-display text-3xl font-semibold tabular-nums tracking-[0.12em] text-canvas">
        {account.number}
      </p>

      <p className="relative mt-5 text-xs uppercase tracking-[0.25em] text-creme/90">Atas Nama</p>
      <p className="relative mt-1 break-words text-base font-medium text-creme">{account.holder}</p>

      <AnimatedButton
        variant="light"
        className="relative mt-7 w-full"
        onClick={handleCopy}
      >
        {copied ? (
          <>
            <span className="grid h-5 w-5 place-items-center rounded-full bg-foliage text-canvas">
              <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
            </span>
            Tersalin
          </>
        ) : (
          <>
            <Copy className="h-4 w-4" aria-hidden="true" />
            Salin Nomor Rekening
          </>
        )}
      </AnimatedButton>

      <p className="relative mt-3 min-h-5 text-center text-xs text-creme" role="status">
        {copyFailed && !copied
          ? "Tidak dapat menyalin otomatis. Tekan lama nomor rekening untuk salin manual."
          : ""}
      </p>
    </article>
    </TiltCard>
  );
}

export function GiftCard() {
  return (
    <section
      id="hadiah"
      aria-label="Wedding gift"
      className="scroll-mt-4 bg-canvas px-6 py-16 md:px-10 md:py-24"
    >
      <div className="mx-auto max-w-5xl">
        <RevealCard>
          <SectionHeading
            eyebrow="Wedding Gift"
            title="Tanda Kasih"
            description="Doa restu Anda adalah hadiah terindah bagi kami. Bila berkenan memberikan tanda kasih, dapat melalui rekening berikut."
          />
        </RevealCard>

        <div
          className={
            giftAccounts.length === 1
              ? "mx-auto mt-10 max-w-md md:mt-14"
              : "mt-10 grid gap-6 md:mt-14 md:grid-cols-2 md:items-start lg:gap-8"
          }
        >
          {giftAccounts.map((account, index) => (
            <RevealCard key={`${account.bank}-${account.number}`} delay={index * 0.08}>
              <AccountCard account={account} />
            </RevealCard>
          ))}
        </div>
      </div>
    </section>
  );
}
