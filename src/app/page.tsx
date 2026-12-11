import { Suspense } from "react";
import {
  COVER_FRAME_CLASSES,
  COVER_SHELL_CLASSES,
  CoverContent,
} from "@/components/invitation/CoverContent";
import { InvitationShell } from "@/components/invitation/InvitationShell";
import { SplashScreen } from "@/components/invitation/SplashScreen";
import { ShimmerSkeleton } from "@/components/ui/ShimmerSkeleton";
import { normalizeGuestName } from "@/lib/rsvp";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

type HomePageProps = {
  searchParams: SearchParams;
};

export default function HomePage({ searchParams }: HomePageProps) {
  return (
    <>
      {/* Di luar Suspense agar ikut shell statis dan tampil sejak HTML pertama tiba. */}
      <SplashScreen />
      {/* Parameter ?to= baru diketahui saat ada permintaan. Selama itu, cover
          dengan skeleton nama tamu menjadi shell statis halaman. */}
      <Suspense fallback={<CoverFallback />}>
        <Invitation searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Invitation({ searchParams }: { searchParams: SearchParams }) {
  const { to } = await searchParams;
  const guestName = normalizeGuestName(Array.isArray(to) ? to[0] : to);

  return <InvitationShell guestName={guestName} />;
}

function CoverFallback() {
  return (
    <div className={COVER_SHELL_CLASSES}>
      <div className={COVER_FRAME_CLASSES}>
        <CoverContent
          guestSlot={<ShimmerSkeleton className="h-8 w-48 rounded-full" />}
          actionSlot={<ShimmerSkeleton className="h-12 w-52 rounded-full" />}
        />
      </div>
    </div>
  );
}
