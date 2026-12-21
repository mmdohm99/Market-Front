import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles, Star, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import SmartImage from "@/components/common/smart-image";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n";

/**
 * Hero: brand message on the left, admin-managed images (hero features or
 * banners) as a clay carousel on the right. Auto-advances, pauses on hover.
 */
function Hero({ slides = [] }) {
  const { t } = useT();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = slides.length;

  useEffect(() => {
    if (count < 2 || paused) return undefined;
    const id = setInterval(() => setIndex((i) => (i + 1) % count), 5500);
    return () => clearInterval(id);
  }, [count, paused]);

  const current = slides[index % Math.max(count, 1)];

  return (
    <section className="container-page pt-6 sm:pt-10">
      <div className="clay relative grid items-center gap-8 overflow-hidden p-6 sm:p-10 lg:grid-cols-[1.05fr_1fr] lg:p-14">
        <div aria-hidden className="pointer-events-none absolute -start-24 -top-24 h-72 w-72 rounded-full bg-tint-pink blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-32 end-1/3 h-72 w-72 rounded-full bg-tint-lilac blur-3xl" />

        <div className="relative z-10 space-y-6 animate-fade-in-up">
          <span className="inline-flex items-center gap-2 rounded-full bg-background/70 px-4 py-2 text-xs font-bold uppercase tracking-widest text-primary shadow-clay-sm">
            <Sparkles className="h-3.5 w-3.5" /> {t("home.badge")}
          </span>
          <h1 className="text-[2.6rem] font-semibold leading-[1.02] sm:text-6xl lg:text-7xl">
            {current?.title || (
              <>
                {t("home.heroBefore")} <span className="text-gradient italic rtl:not-italic">{t("home.heroSoft")}</span>{t("home.heroAfter")}
              </>
            )}
          </h1>
          <p className="max-w-md text-base text-muted-foreground sm:text-lg">
            {current?.description || t("home.heroText")}
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to={current?.link || "/shop/listing"}>
                {t("home.shopCollection")} <ArrowRight className="rtl-flip" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/shop/listing?sortBy=bestselling">{t("nav.bestSellers")}</Link>
            </Button>
          </div>
          <div className="flex flex-wrap items-center gap-5 pt-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5"><Star className="h-4 w-4 fill-warning text-warning" /> {t("home.loved")}</span>
            <span className="flex items-center gap-1.5"><Truck className="h-4 w-4 text-success" /> {t("product.cod")}</span>
          </div>
        </div>

        <div
          className="relative z-10"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] shadow-clay sm:aspect-square lg:aspect-[4/5]">
            {count === 0 ? (
              <div className="grid h-full place-items-center bg-gradient-to-br from-tint-pink via-tint-peach to-tint-lilac">
                <img src="/nodum-mark.png" alt="" width={334} height={190} className="h-auto w-48 animate-float select-none opacity-40" draggable={false} />
              </div>
            ) : (
              slides.map((slide, i) => (
                <SmartImage
                  key={slide._id || i}
                  src={slide.image}
                  alt={slide.title || t("home.heroAlt")}
                  width={900}
                  priority={i === 0}
                  className={cn("absolute inset-0 transition-[opacity,transform] duration-1000", i === index ? "scale-100 opacity-100" : "scale-105 opacity-0")}
                />
              ))
            )}
          </div>

          {count > 1 && (
            <div className="absolute -bottom-4 left-1/2 flex -translate-x-1/2 rtl:flex-row-reverse items-center gap-2 rounded-2xl bg-card p-1.5 shadow-clay-sm">
              <button type="button" aria-label={t("home.prevSlide")} onClick={() => setIndex((i) => (i - 1 + count) % count)} className="grid h-8 w-8 place-items-center rounded-full transition hover:bg-primary/10 hover:text-primary active:scale-90">
                <ChevronLeft className="rtl-flip h-4 w-4" />
              </button>
              {slides.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={t("home.goToSlide", { n: i + 1 })}
                  aria-current={i === index}
                  onClick={() => setIndex(i)}
                  className={cn("h-2 rounded-full transition-all", i === index ? "w-6 bg-primary" : "w-2 bg-muted-foreground/30")}
                />
              ))}
              <button type="button" aria-label={t("home.nextSlide")} onClick={() => setIndex((i) => (i + 1) % count)} className="grid h-8 w-8 place-items-center rounded-full transition hover:bg-primary/10 hover:text-primary active:scale-90">
                <ChevronRight className="rtl-flip h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default Hero;
