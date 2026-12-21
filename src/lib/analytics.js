const VISITOR_KEY = "market_visitor_id";
const SESSION_KEY = "market_session_id";
const SESSION_STARTED_KEY = "market_session_started_at";
const SESSION_IDLE_MS = 30 * 60 * 1000;
const HEARTBEAT_MS = 15000;

function createId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `id_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function readStorage(storage, key) {
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(storage, key, value) {
  try {
    storage.setItem(key, value);
  } catch {
    // Ignore private-mode storage failures.
  }
}

function getVisitorId() {
  let visitorId = readStorage(localStorage, VISITOR_KEY);
  if (!visitorId) {
    visitorId = createId();
    writeStorage(localStorage, VISITOR_KEY, visitorId);
  }
  return visitorId;
}

function getSession() {
  const now = Date.now();
  let sessionId = readStorage(sessionStorage, SESSION_KEY);
  const startedAt = Number(readStorage(sessionStorage, SESSION_STARTED_KEY) || 0);
  const lastTick = Number(readStorage(sessionStorage, "market_session_last_tick") || 0);

  if (!sessionId || (lastTick && now - lastTick > SESSION_IDLE_MS)) {
    sessionId = createId();
    writeStorage(sessionStorage, SESSION_KEY, sessionId);
    writeStorage(sessionStorage, SESSION_STARTED_KEY, String(now));
  } else if (!startedAt) {
    writeStorage(sessionStorage, SESSION_STARTED_KEY, String(now));
  }

  writeStorage(sessionStorage, "market_session_last_tick", String(now));
  return {
    sessionId,
    startedAt: Number(readStorage(sessionStorage, SESSION_STARTED_KEY) || now),
  };
}

function shouldTrack(pathname) {
  return (
    pathname.startsWith("/shop") &&
    !pathname.startsWith("/admin") &&
    !pathname.startsWith("/auth")
  );
}

function getReferrer() {
  try {
    const referrer = document.referrer || "";
    if (!referrer) return "";
    const currentHost = window.location.host;
    const referrerHost = new URL(referrer).host;
    if (referrerHost === currentHost) return "";
    return referrer;
  } catch {
    return "";
  }
}

function sendTrack(payload) {
  const url = `${import.meta.env.VITE_API_URL}/analytics/track`;

  fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    keepalive: true,
  }).catch(() => {});
}

export { createId, getVisitorId, getSession, shouldTrack, getReferrer, sendTrack, HEARTBEAT_MS };
