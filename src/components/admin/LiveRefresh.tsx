"use client";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";

const INTERVAL_MS = 20_000;
/** Don't refetch more often than this when focus/visibility events fire in bursts. */
const MIN_GAP_MS = 3_000;

/**
 * Keeps server-rendered admin data fresh without exposing any tables to the
 * anon key: it just re-runs the server component via router.refresh().
 * Polls every ~20s, refreshes on focus / tab-visible, and pauses while the
 * tab is hidden. `renderedAt` changes on every server render, which is how the
 * "updated Xs ago" label stays honest.
 */
export function LiveRefresh({ renderedAt }: { renderedAt: number }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [now, setNow] = useState(renderedAt);
  const lastRefreshRef = useRef(0);

  const refresh = useCallback(() => {
    lastRefreshRef.current = Date.now();
    startTransition(() => {
      router.refresh();
    });
  }, [router]);

  // Poll while visible.
  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") refresh();
    }, INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [refresh]);

  // Refresh when the user returns to the tab / window.
  useEffect(() => {
    const maybeRefresh = () => {
      if (document.visibilityState !== "visible") return;
      if (Date.now() - lastRefreshRef.current < MIN_GAP_MS) return;
      refresh();
    };
    window.addEventListener("focus", maybeRefresh);
    document.addEventListener("visibilitychange", maybeRefresh);
    return () => {
      window.removeEventListener("focus", maybeRefresh);
      document.removeEventListener("visibilitychange", maybeRefresh);
    };
  }, [refresh]);

  // Tick the "ago" label.
  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") setNow(Date.now());
    }, 1_000);
    return () => window.clearInterval(id);
  }, []);

  const seconds = Math.max(0, Math.round((Math.max(now, renderedAt) - renderedAt) / 1000));
  const label =
    seconds < 5 ? "just now" : seconds < 60 ? `${seconds}s ago` : `${Math.floor(seconds / 60)}m ago`;

  return (
    <div className="flex items-center justify-end gap-2 mb-4 text-xs text-gray-500 dark:text-gray-500 font-medium">
      <span className="relative flex h-2 w-2" aria-hidden="true">
        <span className="absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-60 animate-ping" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-green-500" />
      </span>
      <span aria-live="off">Live · updated {label}</span>
      <button
        type="button"
        onClick={refresh}
        disabled={isPending}
        aria-label="Refresh now"
        title="Refresh now"
        className="w-6 h-6 flex items-center justify-center rounded-lg text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5 disabled:opacity-50 transition-colors"
      >
        <RefreshCw size={12} className={isPending ? "animate-spin" : ""} />
      </button>
    </div>
  );
}
