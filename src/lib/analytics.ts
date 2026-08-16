import { trackEvent } from "./public.functions";
import type { AnalyticsEventType } from "./analytics.server";

const VISITOR_KEY = "buka.visitor";
const SESSION_KEY = "buka.session";
const QR_KEY = "buka.qr";

function randomId(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function readOrCreate(store: Storage, key: string): string {
  const existing = store.getItem(key);
  if (existing) return existing;
  const id = randomId();
  store.setItem(key, id);
  return id;
}

function deviceCategory(): string {
  const w = window.innerWidth;
  if (w < 640) return "mobile";
  if (w < 1024) return "tablet";
  return "desktop";
}

/** Opaque, random, browser-local anonymous id. Never derived from device or IP. */
export function visitorId(): string {
  if (typeof window === "undefined") return "";
  return readOrCreate(localStorage, VISITOR_KEY);
}

export function rememberQrSlug(slug: string) {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(QR_KEY, slug);
}

const sent = new Map<string, number>();
const DEDUPE_MS = 3000;

/** Fire-and-forget anonymous analytics. No names, emails or IP addresses. */
export function track(
  eventType: AnalyticsEventType,
  options: { dayNumber?: number | null; key?: string; platform?: string } = {},
) {
  if (typeof window === "undefined") return;

  const dedupeKey = `${eventType}:${options.platform ?? ""}:${options.key ?? options.dayNumber ?? ""}`;
  const now = Date.now();
  const last = sent.get(dedupeKey);
  if (last && now - last < DEDUPE_MS) return;
  sent.set(dedupeKey, now);

  void trackEvent({
    data: {
      eventType,
      visitorId: readOrCreate(localStorage, VISITOR_KEY),
      sessionId: readOrCreate(sessionStorage, SESSION_KEY),
      qrSlug: sessionStorage.getItem(QR_KEY),
      dayNumber: options.dayNumber ?? null,
      pagePath: window.location.pathname,
      deviceCategory: deviceCategory(),
      referrer: document.referrer || null,
      platform: options.platform ?? null,
    },
  }).catch(() => {
    /* analytics must never break the experience */
  });
}