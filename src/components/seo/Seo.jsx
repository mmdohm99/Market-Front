import { Helmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";
import { useT } from "@/i18n";
import { CANONICAL_PARAMS, DEFAULT_OG_IMAGE, OG_LOCALE, SITE_NAME, absoluteUrl, getRouteSeo, socialImage } from "@/lib/seo-config";

/** Canonical URL for the current page in a given language: path + meaningful params (+ lang=ar). */
export function useCanonical() {
  const { pathname, search } = useLocation();
  const params = new URLSearchParams(search);
  return (lang) => {
    const kept = new URLSearchParams();
    CANONICAL_PARAMS.forEach((key) => params.get(key) && kept.set(key, params.get(key)));
    if (lang === "ar") kept.set("lang", "ar");
    const query = kept.toString();
    return absoluteUrl(`${pathname === "/" ? "/shop/home" : pathname}${query ? `?${query}` : ""}`);
  };
}

/**
 * Reusable head tags. Render <Seo /> anywhere; the deepest one wins (react-helmet-async).
 *
 *   <Seo title="Gold ring" description="…" image={url} type="product" jsonLd={[…]} />
 *
 * Adds: <title>, description, canonical, robots, hreflang (en / ar / x-default),
 * Open Graph, Twitter card and JSON-LD.
 */
function Seo({ title, description, image, type = "website", noindex = false, jsonLd, extraMeta = [] }) {
  const { lang } = useT();
  const canonical = useCanonical();
  const site = SITE_NAME[lang];
  const fullTitle = title ? (title.includes(site) ? title : `${title} | ${site}`) : site;
  const url = canonical(lang);
  const ogImage = image ? socialImage(image) : absoluteUrl(DEFAULT_OG_IMAGE);
  const schemas = (Array.isArray(jsonLd) ? jsonLd : [jsonLd]).filter(Boolean);

  return (
    <Helmet prioritizeSeoTags>
      <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} />
      <title>{fullTitle}</title>
      {description && <meta name="description" content={description} />}
      <meta name="robots" content={noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large"} />
      <link rel="canonical" href={url} />
      {!noindex && <link rel="alternate" hrefLang="en" href={canonical("en")} />}
      {!noindex && <link rel="alternate" hrefLang="ar" href={canonical("ar")} />}
      {!noindex && <link rel="alternate" hrefLang="x-default" href={canonical("en")} />}

      <meta property="og:site_name" content={site} />
      <meta property="og:type" content={type} />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={fullTitle} />
      {description && <meta property="og:description" content={description} />}
      <meta property="og:image" content={ogImage} />
      <meta property="og:image:alt" content={fullTitle} />
      <meta property="og:locale" content={OG_LOCALE[lang]} />
      <meta property="og:locale:alternate" content={OG_LOCALE[lang === "ar" ? "en" : "ar"]} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      {description && <meta name="twitter:description" content={description} />}
      <meta name="twitter:image" content={ogImage} />

      {extraMeta.map((m) => (
        <meta key={m.property || m.name} {...m} />
      ))}
      {schemas.map((schema, i) => (
        <script key={i} type="application/ld+json">
          {JSON.stringify({ "@context": "https://schema.org", ...schema })}
        </script>
      ))}
    </Helmet>
  );
}

/** Route-level defaults (mounted once in App). Dynamic pages override with their own <Seo>. */
export function RouteSeo() {
  const { pathname } = useLocation();
  const { t } = useT();
  const route = getRouteSeo(pathname);
  return <Seo title={t(`seo.${route.key}.title`)} description={t(`seo.${route.key}.description`)} noindex={route.noindex} />;
}

/** BreadcrumbList schema from [{ name, path }] items. */
export function breadcrumbSchema(items) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export default Seo;
