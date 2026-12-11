"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatedButton } from "@/components/ui/AnimatedButton";
import { AttendanceBadge } from "@/components/ui/AttendanceBadge";
import { ShimmerSkeleton } from "@/components/ui/ShimmerSkeleton";
import { useNow } from "@/lib/hooks";
import { parseList, parsePublicWish, toPublicWish, type PublicWish, type RsvpRow } from "@/lib/rsvp";
import { getSupabaseBrowser } from "@/lib/supabase";
import { formatRelativeTime, getInitials, readJson } from "@/lib/utils";

const PAGE_SIZE = 20;
const MAX_REFRESH_SIZE = 100;
const REFRESH_DEBOUNCE_MS = 400;

type FeedStatus = "loading" | "ready" | "error";

type WishesPage = {
  wishes: PublicWish[];
  hasMore: boolean;
};

export type WishesFeedState = {
  wishes: PublicWish[];
  status: FeedStatus;
  hasMore: boolean;
  loadingMore: boolean;
  loadMoreFailed: boolean;
  loadMore: () => void;
  retry: () => void;
  /** Menyisipkan atau memperbarui ucapan milik pengirim langsung dari respons kirim. */
  upsertOwn: (row: RsvpRow) => void;
};

async function fetchWishes(limit: number, before?: string): Promise<WishesPage | null> {
  const params = new URLSearchParams({ limit: String(limit) });
  if (before) params.set("before", before);

  try {
    const response = await fetch(`/api/rsvp?${params.toString()}`, { cache: "no-store" });
    if (!response.ok) return null;
    const data = await readJson(response);
    if (typeof data !== "object" || data === null) return null;
    const record = data as Record<string, unknown>;
    return {
      wishes: parseList(record.wishes, parsePublicWish),
      hasMore: record.hasMore === true,
    };
  } catch {
    return null;
  }
}

function byNewest(a: PublicWish, b: PublicWish): number {
  return Date.parse(b.created_at) - Date.parse(a.created_at);
}

export function useWishesFeed(): WishesFeedState {
  const [wishes, setWishes] = useState<PublicWish[]>([]);
  const [status, setStatus] = useState<FeedStatus>("loading");
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadMoreFailed, setLoadMoreFailed] = useState(false);

  const loadedCount = useRef(0);
  const requestSeq = useRef(0);

  useEffect(() => {
    loadedCount.current = wishes.length;
  }, [wishes.length]);

  // Data selalu diambil ulang dari API; event Realtime hanya dipakai sebagai sinyal.
  // State hanya diubah dari callback hasil fetch, bukan langsung di badan effect.
  const refresh = useCallback(() => {
    requestSeq.current += 1;
    const seq = requestSeq.current;
    const limit = Math.min(MAX_REFRESH_SIZE, Math.max(PAGE_SIZE, loadedCount.current));

    void fetchWishes(limit).then((page) => {
      // Abaikan hasil yang sudah digantikan permintaan lebih baru atau setelah unmount.
      if (seq !== requestSeq.current) return;

      if (!page) {
        setStatus((current) => (current === "loading" ? "error" : current));
        return;
      }
      setWishes(page.wishes);
      setHasMore(page.hasMore);
      setStatus("ready");
    });
  }, []);

  useEffect(() => {
    let timer: number | undefined;

    function scheduleRefresh() {
      window.clearTimeout(timer);
      timer = window.setTimeout(refresh, REFRESH_DEBOUNCE_MS);
    }

    function handleVisibilityChange() {
      if (document.visibilityState === "visible") scheduleRefresh();
    }

    refresh();
    document.addEventListener("visibilitychange", handleVisibilityChange);

    const supabase = getSupabaseBrowser();
    const channel = supabase
      ? supabase
          .channel("rsvps-feed")
          .on("postgres_changes", { event: "*", schema: "public", table: "rsvps" }, scheduleRefresh)
          .subscribe()
      : null;

    return () => {
      requestSeq.current += 1;
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      if (supabase && channel) {
        void supabase.removeChannel(channel);
      }
    };
  }, [refresh]);

  const loadMore = useCallback(async () => {
    const last = wishes[wishes.length - 1];
    if (loadingMore || !last) return;

    setLoadingMore(true);
    setLoadMoreFailed(false);
    const seq = requestSeq.current;
    const page = await fetchWishes(PAGE_SIZE, last.created_at);
    setLoadingMore(false);

    if (!page) {
      setLoadMoreFailed(true);
      return;
    }
    // Daftar sudah dimuat ulang selama permintaan berjalan: hasil ini usang.
    if (seq !== requestSeq.current) return;

    setWishes((current) => {
      const known = new Set(current.map((wish) => wish.id));
      return [...current, ...page.wishes.filter((wish) => !known.has(wish.id))];
    });
    setHasMore(page.hasMore);
  }, [loadingMore, wishes]);

  const retry = useCallback(() => {
    setStatus("loading");
    refresh();
  }, [refresh]);

  const upsertOwn = useCallback(
    (row: RsvpRow) => {
      const wish = toPublicWish(row);
      setWishes((current) => {
        const others = current.filter((entry) => entry.id !== row.id);
        return wish ? [...others, wish].sort(byNewest) : others;
      });
      // Menyelaraskan urutan dan paginasi dengan data di server.
      refresh();
    },
    [refresh],
  );

  return {
    wishes,
    status,
    hasMore,
    loadingMore,
    loadMoreFailed,
    loadMore: () => {
      void loadMore();
    },
    retry,
    upsertOwn,
  };
}

function WishCard({ wish, now }: { wish: PublicWish; now: number | null }) {
  return (
    <article className="rounded-2xl border border-creme bg-canvas p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-cabernet text-sm font-semibold text-canvas"
        >
          {getInitials(wish.guest_name)}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h3 className="min-w-0 break-words text-sm font-semibold text-ink">{wish.guest_name}</h3>
            <AttendanceBadge attendance={wish.attendance} />
          </div>
          <p className="mt-0.5 min-h-4 text-xs text-ink/70">
            <time dateTime={wish.created_at}>
              {now === null ? "" : formatRelativeTime(wish.created_at, now)}
            </time>
          </p>
        </div>
      </div>
      <p className="mt-3 whitespace-pre-line break-words text-sm leading-relaxed text-ink/90">
        {wish.wish_message}
      </p>
    </article>
  );
}

function WishSkeleton() {
  return (
    <div className="rounded-2xl border border-creme bg-canvas p-4">
      <div className="flex items-center gap-3">
        <ShimmerSkeleton className="h-10 w-10 shrink-0 rounded-full" />
        <div className="flex-1 space-y-2">
          <ShimmerSkeleton className="h-3.5 w-2/5 rounded-full" />
          <ShimmerSkeleton className="h-3 w-1/4 rounded-full" />
        </div>
      </div>
      <ShimmerSkeleton className="mt-4 h-3 w-full rounded-full" />
      <ShimmerSkeleton className="mt-2 h-3 w-4/5 rounded-full" />
    </div>
  );
}

export function WishesFeed({ feed }: { feed: WishesFeedState }) {
  const now = useNow(60_000);
  const { wishes, status, hasMore, loadingMore, loadMoreFailed } = feed;

  return (
    <div>
      <h3 className="text-center font-display text-3xl font-semibold text-cabernet lg:text-left">
        Ucapan &amp; Doa
      </h3>

      <div className="mt-6" aria-busy={status === "loading"}>
        {wishes.length > 0 ? (
          <ul className="space-y-3">
            <AnimatePresence initial={false}>
              {wishes.map((wish) => (
                <motion.li
                  key={wish.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                >
                  <WishCard wish={wish} now={now} />
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        ) : status === "loading" ? (
          <div className="space-y-3">
            <span className="sr-only">Memuat ucapan</span>
            <WishSkeleton />
            <WishSkeleton />
            <WishSkeleton />
          </div>
        ) : status === "error" ? (
          <div className="rounded-2xl border border-creme bg-canvas p-6 text-center">
            <p className="text-sm text-ink/85">Ucapan belum dapat dimuat.</p>
            <AnimatedButton variant="outline" size="sm" className="mt-4" onClick={feed.retry}>
              Coba Lagi
            </AnimatedButton>
          </div>
        ) : (
          <p className="rounded-2xl border border-dashed border-winterscape bg-canvas p-6 text-center text-sm text-ink/85">
            Jadilah yang pertama mengirim ucapan.
          </p>
        )}
      </div>

      {wishes.length > 0 && hasMore ? (
        <div className="mt-6 text-center">
          <AnimatedButton
            variant="outline"
            size="sm"
            status={loadingMore ? "loading" : "idle"}
            onClick={feed.loadMore}
          >
            Lihat lebih banyak
          </AnimatedButton>
          <p className="mt-2 min-h-5 text-xs text-cabernet" role="status">
            {loadMoreFailed ? "Gagal memuat ucapan berikutnya. Silakan coba lagi." : ""}
          </p>
        </div>
      ) : null}
    </div>
  );
}
