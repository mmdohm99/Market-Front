/**
 * SEO settings. Set VITE_SITE_URL to the live storefront address
 * (e.g. https://nodumgallery.com) so canonical links and share images are absolute.
 */
export const SITE_URL = (import.meta.env.VITE_SITE_URL && !import.meta.env.VITE_SITE_URL.includes("yourstore")
  ? import.meta.env.VITE_SITE_URL
  : typeof window !== "undefined"
    ? window.location.origin
    : ""
).replace(/\/$/, "");

export const SITE_NAME = { en: "Nodum Gallery", ar: "نودم جاليري" };
export const DEFAULT_OG_IMAGE = "/nodum.jpg"; // 2048×2048 logo; product pages use the product photo
export const OG_LOCALE = { en: "en_US", ar: "ar_EG" };

/** Query params that change what a page *is* (kept in canonical URLs). Everything else is a view variation. */
export const CANONICAL_PARAMS = ["category", "brand"];

/**
 * Per-route defaults. Titles/descriptions are i18n keys under "seo.*".
 * Pages with dynamic content (product, filtered listing) render their own <Seo> on top.
 */
const ROUTES = [
  { match: (p) => p === "/shop/home" || p === "/", key: "home" },
  { match: (p) => p.startsWith("/shop/listing"), key: "listing" },
  { match: (p) => p.startsWith("/shop/product"), key: "product" },
  { match: (p) => p.startsWith("/shop/checkout"), key: "checkout", noindex: true },
  { match: (p) => p.startsWith("/shop/order-success"), key: "orderSuccess", noindex: true },
  { match: (p) => p.startsWith("/shop/account"), key: "account", noindex: true },
  { match: (p) => p.startsWith("/auth/login"), key: "login", noindex: true },
  { match: (p) => p.startsWith("/auth/register"), key: "register", noindex: true },
  { match: (p) => p.startsWith("/admin"), key: "admin", noindex: true },
  { match: (p) => p.startsWith("/unauth-page"), key: "unauth", noindex: true },
];

export function getRouteSeo(pathname) {
  return ROUTES.find((route) => route.match(pathname)) || { key: "notFound", noindex: true };
}

export const absoluteUrl = (path) => (!path ? SITE_URL : /^https?:\/\//.test(path) ? path : `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`);

/** Social-card crop for Cloudinary images (JPG because WhatsApp ignores WebP/AVIF). */
export function socialImage(url) {
  if (!url) return absoluteUrl(DEFAULT_OG_IMAGE);
  if (url.includes("res.cloudinary.com") && url.includes("/upload/")) {
    return url.replace("/upload/", "/upload/f_jpg,q_auto,w_1200,h_630,c_fill,g_auto/");
  }
  return absoluteUrl(url);
}
