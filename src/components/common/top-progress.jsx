import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { getLoadingCount, subscribeLoading } from "@/api/client";

// Route-level loading (lazy pages) registers here too, via <RouteLoading />.
let routeLoading = 0;
const routeListeners = new Set();
function setRouteLoading(delta) {
  routeLoading = Math.max(0, routeLoading + delta);
  routeListeners.forEach((l) => l());
}

function useBusy() {
  const requests = useSyncExternalStore(subscribeLoading, getLoadingCount);
  const routes = useSyncExternalStore(
    (cb) => {
      routeListeners.add(cb);
      return () => routeListeners.delete(cb);
    },
    () => routeLoading,
  );
  return requests + routes > 0;
}

/** Drop inside a Suspense fallback: marks the route as loading while mounted. */
export function RouteLoading({ children = null }) {
  useEffect(() => {
    setRouteLoading(1);
    return () => setRouteLoading(-1);
  }, []);
  return children;
}

/**
 * Slim gradient bar at the very top of the page (like premium web apps).
 * Appears only if loading lasts > 150 ms, creeps forward, then completes and fades.
 */
function TopProgress() {
  const busy = useBusy();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const timers = useRef({});

  useEffect(() => {
    const t = timers.current;
    clearTimeout(t.show);
    clearTimeout(t.hide);
    clearInterval(t.trickle);

    if (busy) {
      t.show = setTimeout(() => {
        setVisible(true);
        setProgress((p) => (p > 0 && p < 90 ? p : 12));
        t.trickle = setInterval(() => setProgress((p) => (p < 90 ? p + (90 - p) * 0.08 : p)), 200);
      }, 150);
    } else {
      setProgress((p) => (p > 0 ? 100 : 0));
      t.hide = setTimeout(() => {
        setVisible(false);
        setProgress(0);
      }, 350);
    }
    return () => {
      clearTimeout(t.show);
      clearInterval(t.trickle);
    };
  }, [busy]);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-[3px]"
      style={{ opacity: visible ? 1 : 0, transition: "opacity 300ms ease" }}
    >
      <div
        className="h-full rounded-e-full bg-brand shadow-[0_0_12px_hsl(var(--primary)/0.7)]"
        style={{
          width: `${progress}%`,
          transition: "width 300ms cubic-bezier(0.22,1,0.36,1)",
          marginInlineStart: 0,
        }}
      />
    </div>
  );
}

export default TopProgress;
