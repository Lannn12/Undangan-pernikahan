"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

/** Flag yang aktif selama durasi tertentu, mis. status "Tersalin" selama 2 detik. */
export function useTimedFlag(durationMs: number): [boolean, () => void] {
  const [active, setActive] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    return () => window.clearTimeout(timer.current);
  }, []);

  const trigger = useCallback(() => {
    setActive(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setActive(false), durationMs);
  }, [durationMs]);

  return [active, trigger];
}

function subscribeNever(): () => void {
  return () => {};
}

/** false saat render server dan hydration, true setelahnya. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );
}

type Ticker = {
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => number | null;
};

const tickers = new Map<number, Ticker>();

function getTicker(intervalMs: number): Ticker {
  const existing = tickers.get(intervalMs);
  if (existing) return existing;

  let now: number | null = null;
  let timer: number | undefined;
  const listeners = new Set<() => void>();

  const ticker: Ticker = {
    subscribe(listener) {
      listeners.add(listener);
      if (listeners.size === 1) {
        now = Date.now();
        timer = window.setInterval(() => {
          now = Date.now();
          listeners.forEach((notify) => notify());
        }, intervalMs);
      }
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0 && timer !== undefined) {
          window.clearInterval(timer);
          timer = undefined;
        }
      };
    },
    getSnapshot() {
      return now;
    },
  };

  tickers.set(intervalMs, ticker);
  return ticker;
}

function getServerNow(): null {
  return null;
}

/**
 * Waktu saat ini (ms) yang diperbarui berkala. Bernilai null saat render server
 * dan hydration, sehingga tidak memicu hydration mismatch.
 */
export function useNow(intervalMs: number): number | null {
  const ticker = getTicker(intervalMs);
  return useSyncExternalStore(ticker.subscribe, ticker.getSnapshot, getServerNow);
}
