import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  createId,
  getReferrer,
  getSession,
  getVisitorId,
  HEARTBEAT_MS,
  sendTrack,
  shouldTrack,
} from "@/lib/analytics";

function VisitTracker() {
  const location = useLocation();
  const userId = useSelector((state) => state.auth.user?.id || null);
  const userIdRef = useRef(userId);
  const accumulatedMsRef = useRef(0);
  const lastTickRef = useRef(Date.now());
  const hiddenRef = useRef(typeof document !== "undefined" && document.hidden);

  userIdRef.current = userId;

  useEffect(() => {
    if (!shouldTrack(location.pathname)) {
      return undefined;
    }

    let active = false;
    let heartbeat = 0;
    const visitorId = getVisitorId();
    const { sessionId } = getSession();
    const pageViewId = createId();
    accumulatedMsRef.current = 0;
    lastTickRef.current = Date.now();
    hiddenRef.current = document.hidden;

    const buildPayload = () => {
      const { sessionId: activeSessionId, startedAt } = getSession();
      return {
        visitorId,
        sessionId: activeSessionId || sessionId,
        pageViewId,
        path: `${location.pathname}${location.search || ""}`,
        title: document.title || "",
        referrer: getReferrer(),
        durationMs: accumulatedMsRef.current,
        sessionDurationMs: Math.max(0, Date.now() - startedAt),
        userId: userIdRef.current || null,
      };
    };

    const tick = () => {
      if (hiddenRef.current) return;
      const now = Date.now();
      accumulatedMsRef.current += now - lastTickRef.current;
      lastTickRef.current = now;
    };

    const onVisibility = () => {
      if (!active) return;
      if (document.hidden) {
        tick();
        hiddenRef.current = true;
        sendTrack(buildPayload());
      } else {
        hiddenRef.current = false;
        lastTickRef.current = Date.now();
      }
    };

    const onPageHide = () => {
      if (!active) return;
      tick();
      sendTrack(buildPayload());
    };

    const startId = window.setTimeout(() => {
      active = true;
      lastTickRef.current = Date.now();
      sendTrack(buildPayload());

      heartbeat = window.setInterval(() => {
        tick();
        if (!hiddenRef.current) {
          sendTrack(buildPayload());
        }
      }, HEARTBEAT_MS);

      document.addEventListener("visibilitychange", onVisibility);
      window.addEventListener("pagehide", onPageHide);
    }, 150);

    return () => {
      window.clearTimeout(startId);
      window.clearInterval(heartbeat);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", onPageHide);
      if (active) {
        tick();
        sendTrack(buildPayload());
      }
    };
  }, [location.pathname, location.search]);

  return null;
}

export default VisitTracker;
