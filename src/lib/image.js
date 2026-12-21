/**
 * Cloudinary on-the-fly optimisation: serve WebP/AVIF at the size actually
 * displayed instead of the full original upload (often 2–5 MB).
 *   optimizeImage(url, 400) -> .../upload/f_auto,q_auto,c_limit,w_400/...
 * Non-Cloudinary URLs are returned unchanged.
 */
export function optimizeImage(url, width = 600) {
  if (typeof url !== "string" || !url.includes("res.cloudinary.com") || !url.includes("/upload/")) {
    return url || "";
  }
  if (/\/upload\/[^/]*(f_auto|q_auto)/.test(url)) return url;
  return url.replace("/upload/", `/upload/f_auto,q_auto,c_limit,w_${Math.round(width)}/`);
}

/** srcset for responsive images. */
export function imageSrcSet(url, widths = [320, 480, 720, 1080]) {
  if (!url?.includes("res.cloudinary.com")) return undefined;
  return widths.map((w) => `${optimizeImage(url, w)} ${w}w`).join(", ");
}
