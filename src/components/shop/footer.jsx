import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { ArrowUp, HeartHandshake, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { getSocialIcon } from "@/components/common/social-icons";
import BrandLogo from "./brand-logo";
import Reveal from "@/components/common/reveal";
import ThemeToggle from "./theme-toggle";
import LanguageToggle from "@/components/common/language-toggle";
import { useT } from "@/i18n";

const PERKS = [
  { icon: Truck, key: "Delivery", tint: "bg-tint-mint" },
  { icon: ShieldCheck, key: "Cod", tint: "bg-tint-sky" },
  { icon: RotateCcw, key: "Exchange", tint: "bg-tint-peach" },
  { icon: HeartHandshake, key: "Curated", tint: "bg-tint-lilac" },
];

function ShopFooter() {
  const { t } = useT();
  const { categories, socialLinks } = useSelector((state) => state.storefront);
  const year = new Date().getFullYear();

  return (
    <footer className="mt-20 px-3 pb-28 sm:px-5 lg:pb-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {PERKS.map(({ icon: Icon, key, tint }, i) => (
            <Reveal key={key} delay={i * 80} className="clay-sm flex items-center gap-3 p-4">
              <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${tint}`}>
                <Icon className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-sm font-semibold">{t(`footer.perk${key}`)}</span>
                <span className="block text-xs text-muted-foreground">{t(`footer.perk${key}Text`)}</span>
              </span>
            </Reveal>
          ))}
        </div>

        <Reveal className="clay grid gap-10 p-8 md:grid-cols-[1.4fr_1fr_1fr] md:p-10">
          <div className="space-y-4">
            <BrandLogo />
            <p className="max-w-xs text-sm text-muted-foreground">
              {t("footer.about")}
            </p>
            {socialLinks.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {socialLinks.map((link) => {
                  const Icon = getSocialIcon(link.platform);
                  return (
                    <a
                      key={link._id}
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={link.label}
                      className="grid h-11 w-11 place-items-center rounded-2xl bg-background shadow-clay-sm transition hover:-translate-y-0.5 hover:text-primary"
                    >
                      <Icon className="h-5 w-5" />
                    </a>
                  );
                })}
              </div>
            )}
          </div>

          <div>
            <h3 className="font-body text-sm font-bold uppercase tracking-widest text-muted-foreground">{t("footer.shop")}</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link className="hover:text-primary" to="/shop/listing">{t("listing.allProducts")}</Link></li>
              <li><Link className="hover:text-primary" to="/shop/listing?sortBy=newest">{t("nav.newArrivals")}</Link></li>
              <li><Link className="hover:text-primary" to="/shop/listing?sortBy=bestselling">{t("nav.bestSellers")}</Link></li>
              {categories.slice(0, 4).map((category) => (
                <li key={category._id}>
                  <Link className="hover:text-primary" to={`/shop/listing?category=${category.slug}`}>{category.name}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-body text-sm font-bold uppercase tracking-widest text-muted-foreground">{t("footer.help")}</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link className="hover:text-primary" to="/shop/account">{t("footer.track")}</Link></li>
              <li><Link className="hover:text-primary" to="/shop/checkout">{t("footer.checkout")}</Link></li>
              <li><Link className="hover:text-primary" to="/auth/register">{t("footer.createAccount")}</Link></li>
            </ul>
          </div>
        </Reveal>

        <div className="flex flex-col items-center justify-between gap-3 px-2 text-xs text-muted-foreground sm:flex-row">
          <p>{t("footer.rights", { year })}</p>
          <div className="flex items-center gap-2">
            <LanguageToggle className="h-9 min-w-9" />
            <ThemeToggle className="h-9 w-9" />
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}
              aria-label={t("footer.backToTop")}
              title={t("footer.backToTop")}
              className="group grid h-9 w-9 place-items-center rounded-2xl bg-primary bg-brand-button text-primary-foreground shadow-clay-primary transition hover:-translate-y-0.5 active:shadow-clay-pressed"
            >
              <ArrowUp className="h-4 w-4 transition-transform group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default ShopFooter;
