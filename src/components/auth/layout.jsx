import { Outlet } from "react-router-dom";
import { Heart, Package, Sparkles } from "lucide-react";
import BrandLogo from "@/components/shop/brand-logo";
import ThemeToggle from "@/components/shop/theme-toggle";
import LanguageToggle from "@/components/common/language-toggle";
import PageTransition from "@/components/common/page-transition";
import { useT } from "@/i18n";

function AuthLayout() {
  const { t } = useT();
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden p-6 lg:block">
        <div className="clay relative flex h-full flex-col justify-between overflow-hidden bg-gradient-to-br from-tint-pink via-tint-peach to-tint-lilac p-12">
          <BrandLogo />
          <div aria-hidden className="absolute end-12 top-1/4 grid h-28 w-28 animate-float place-items-center rounded-[2rem] bg-card shadow-clay">
            <Heart className="h-12 w-12 fill-primary text-primary" />
          </div>
          <div aria-hidden className="absolute end-40 top-1/2 grid h-20 w-20 animate-float place-items-center rounded-[1.5rem] bg-card shadow-clay [animation-delay:1.5s]">
            <Package className="h-8 w-8 text-accent" />
          </div>
          <div className="relative max-w-md space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full bg-card/70 px-4 py-2 text-xs font-bold uppercase tracking-widest text-primary">
              <Sparkles className="h-3.5 w-3.5" /> {t("auth.badge")}
            </span>
            <h1 className="text-5xl font-semibold leading-tight">{t("auth.sideTitle")}</h1>
            <p className="text-muted-foreground">{t("auth.sideText")}</p>
          </div>
        </div>
      </div>
      <div className="flex flex-col p-6 sm:p-10">
        <div className="flex items-center justify-between lg:justify-end">
          <BrandLogo className="lg:hidden" />
          <div className="flex items-center gap-2">
            <LanguageToggle />
            <ThemeToggle />
          </div>
        </div>
        <div className="flex flex-1 items-center justify-center py-10">
          <PageTransition className="w-full max-w-md">
            <Outlet />
          </PageTransition>
        </div>
      </div>
    </div>
  );
}

export default AuthLayout;
