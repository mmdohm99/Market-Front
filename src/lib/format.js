/**
 * Locale-aware formatting. The i18n provider calls setFormatLocale() when the
 * language changes. Arabic keeps Latin digits (common on Egyptian stores and
 * easier to read for prices and phone numbers).
 */
let locale = "en";
let intlLocale = "en-GB";
let number = new Intl.NumberFormat(intlLocale, { maximumFractionDigits: 0 });
let compact = new Intl.NumberFormat(intlLocale, { notation: "compact", maximumFractionDigits: 1 });
let relative = new Intl.RelativeTimeFormat(intlLocale, { numeric: "auto", style: "short" });

export function setFormatLocale(lang) {
  locale = lang === "ar" ? "ar" : "en";
  intlLocale = locale === "ar" ? "ar-EG-u-nu-latn" : "en-GB";
  number = new Intl.NumberFormat(intlLocale, { maximumFractionDigits: 0 });
  compact = new Intl.NumberFormat(intlLocale, { notation: "compact", maximumFractionDigits: 1 });
  relative = new Intl.RelativeTimeFormat(intlLocale, { numeric: "auto", style: "short" });
}

const CURRENCY = { en: "EGP", ar: "ج.م" };

/** 1250 -> "1,250 EGP" / "1,250 ج.م" */
export const formatPrice = (value) => `${number.format(Number(value) || 0)} ${CURRENCY[locale]}`;

/** 12500 -> "12.5K" */
export const formatCompact = (value) => compact.format(Number(value) || 0);

export const formatNumber = (value) => number.format(Number(value) || 0);

export function formatDate(value, options = { day: "numeric", month: "short", year: "numeric" }) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString(intlLocale, options);
}

export function formatDateTime(value) {
  return formatDate(value, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

export function formatDuration(ms) {
  const seconds = Math.round((Number(ms) || 0) / 1000);
  const u = locale === "ar" ? { s: "ث", m: "د", h: "س" } : { s: "s", m: "m", h: "h" };
  if (seconds < 60) return `${seconds}${u.s}`;
  const minutes = Math.floor(seconds / 60);
  return minutes < 60 ? `${minutes}${u.m} ${seconds % 60}${u.s}` : `${Math.floor(minutes / 60)}${u.h} ${minutes % 60}${u.m}`;
}

export function timeAgo(value) {
  const diffMinutes = Math.round((new Date(value).getTime() - Date.now()) / 60000);
  if (Math.abs(diffMinutes) < 1) return relative.format(0, "minute");
  if (Math.abs(diffMinutes) < 60) return relative.format(diffMinutes, "minute");
  const hours = Math.round(diffMinutes / 60);
  if (Math.abs(hours) < 24) return relative.format(hours, "hour");
  return formatDate(value);
}

/** The price a shopper actually pays. */
export const effectivePrice = (item) => (Number(item?.salePrice) > 0 ? Number(item.salePrice) : Number(item?.price) || 0);

export const discountPercent = (item) =>
  item?.salePrice > 0 && item?.price > item.salePrice ? Math.round((1 - item.salePrice / item.price) * 100) : 0;

export const shortId = (id) => (id ? `#${String(id).slice(-6).toUpperCase()}` : "");
