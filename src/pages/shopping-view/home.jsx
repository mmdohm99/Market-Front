import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { ArrowRight } from "lucide-react";
import Hero from "@/components/shop/hero";
import SectionHeading from "@/components/shop/section-heading";
import { ProductGrid } from "@/components/shop/product-card";
import SmartImage from "@/components/common/smart-image";
import Reveal from "@/components/common/reveal";
import { useQuery } from "@/hooks/use-query";
import { useT } from "@/i18n";
import Seo from "@/components/seo/Seo";
import { DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL, absoluteUrl } from "@/lib/seo-config";

const TINTS = ["bg-tint-pink", "bg-tint-lilac", "bg-tint-mint", "bg-tint-peach", "bg-tint-sky"];

function CategoryTiles({ categories }) {
  const { t } = useT();
  if (!categories.length) return null;
  return (
    <section className="container-page mt-20">
      <Reveal>
        <SectionHeading eyebrow={t("home.browse")} title={t("home.byCategory")} linkTo="/shop/listing" />
      </Reveal>
      <div className="no-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-4 sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0 lg:grid-cols-5">
        {categories.map((category, i) => (
          <Reveal key={category._id} delay={i * 60} className="w-40 shrink-0 snap-start sm:w-auto">
            <Link
              to={`/shop/listing?category=${category.slug}`}
              className={`clay-interactive group flex h-full flex-col items-center gap-3 rounded-clay p-4 text-center shadow-clay ${TINTS[i % TINTS.length]}`}
            >
              {category.image ? (
                <SmartImage src={category.image} alt="" width={240} className="aspect-square w-full rounded-[1.25rem]" />
              ) : (
                <span className="grid aspect-square w-full place-items-center rounded-[1.25rem] bg-card/60 font-heading text-4xl font-bold text-primary/70">
                  {category.name[0]}
                </span>
              )}
              <span className="font-semibold">{category.name}</span>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function ProductRail({ eyebrow, title, params, linkTo }) {
  const { data, isLoading } = useQuery("/shop/products/get", { params: { limit: 8, ...params }, staleTime: 60_000 });
  const products = data?.data || [];
  if (!isLoading && products.length === 0) return null;
  return (
    <section className="container-page mt-20">
      <Reveal>
        <SectionHeading eyebrow={eyebrow} title={title} linkTo={linkTo} />
      </Reveal>
      <ProductGrid products={products} isLoading={isLoading} />
    </section>
  );
}

function PromoBanners({ banners }) {
  if (!banners.length) return null;
  return (
    <section className="container-page mt-20 grid gap-5 md:grid-cols-2">
      {banners.slice(0, 2).map((banner, i) => (
        <Reveal key={banner._id} delay={i * 100}>
          <Link to={banner.link || "/shop/listing"} className="clay clay-interactive group relative block overflow-hidden p-0">
            <SmartImage src={banner.image} alt={banner.title} width={900} className="aspect-[16/9]" imgClassName="transition-transform duration-700 group-hover:scale-105" />
            <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3 rounded-2xl bg-card/90 p-4 shadow-clay-sm backdrop-blur">
              <div>
                <p className="font-heading text-xl font-semibold">{banner.title}</p>
                {banner.description && <p className="line-clamp-1 text-sm text-muted-foreground">{banner.description}</p>}
              </div>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary bg-brand-button text-primary-foreground">
                <ArrowRight className="rtl-flip h-4 w-4" />
              </span>
            </div>
          </Link>
        </Reveal>
      ))}
    </section>
  );
}

function BrandStrip({ brands }) {
  const { t, isRTL } = useT();
  if (!brands.length) return null;
  const loop = [...brands, ...brands];
  return (
    <section className="mt-20 overflow-hidden py-2" aria-label={t("home.brands")}>
      <div className={`flex w-max gap-4 ${isRTL ? "animate-marquee-rtl" : "animate-marquee"} hover:[animation-play-state:paused]`}>
        {loop.map((brand, i) => (
          <Link
            key={`${brand._id}-${i}`}
            to={`/shop/listing?brand=${brand.slug}`}
            className="clay-sm flex h-20 min-w-44 items-center justify-center gap-3 px-6 font-heading text-lg font-semibold"
            tabIndex={i >= brands.length ? -1 : undefined}
          >
            {brand.logo ? <img src={brand.logo} alt="" className="h-9 w-auto object-contain" loading="lazy" /> : null}
            {brand.name}
          </Link>
        ))}
      </div>
    </section>
  );
}

function ShoppingHome() {
  const { categories, brands, banners, features, socialLinks } = useSelector((state) => state.storefront);
  const heroSlides = features.length ? features : banners;
  const { t, lang } = useT();

  // Tells Google who the store is (knowledge panel, logo, social profiles) and enables
  // the sitelinks search box that searches straight inside the store.
  const schemas = [
    {
      "@type": "OnlineStore",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME.en,
      alternateName: SITE_NAME.ar,
      url: SITE_URL,
      logo: absoluteUrl(DEFAULT_OG_IMAGE),
      image: absoluteUrl(DEFAULT_OG_IMAGE),
      description: t("seo.home.description"),
      areaServed: { "@type": "Country", name: "Egypt" },
      currenciesAccepted: "EGP",
      paymentAccepted: "Cash",
      sameAs: (socialLinks || []).map((link) => link.url).filter((url) => /^https?:\/\//.test(url)),
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME[lang],
      inLanguage: lang === "ar" ? "ar-EG" : "en",
      publisher: { "@id": `${SITE_URL}/#organization` },
      potentialAction: {
        "@type": "SearchAction",
        target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/shop/listing?keyword={search_term_string}` },
        "query-input": "required name=search_term_string",
      },
    },
  ];

  return (
    <div className="pb-10">
      <Seo title={t("seo.home.title")} description={t("seo.home.description")} jsonLd={schemas} />
      <Hero slides={heroSlides} />
      <CategoryTiles categories={categories} />
      <ProductRail eyebrow={t("home.justLanded")} title={t("nav.newArrivals")} params={{ sortBy: "newest" }} linkTo="/shop/listing?sortBy=newest" />
      <PromoBanners banners={features.length ? banners : banners.slice(1)} />
      <ProductRail eyebrow={t("home.favourites")} title={t("nav.bestSellers")} params={{ sortBy: "bestselling" }} linkTo="/shop/listing?sortBy=bestselling" />
      <BrandStrip brands={brands} />
    </div>
  );
}

export default ShoppingHome;
