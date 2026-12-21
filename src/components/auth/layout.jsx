import { Outlet } from "react-router-dom";
import { Sparkles } from "lucide-react";
import BrandLogo from "@/components/shop/brand-logo";
import AuthShowcase from "./showcase";
import ThemeToggle from "@/components/shop/theme-toggle";
import LanguageToggle from "@/components/common/language-toggle";
import PageTransition from "@/components/common/page-transition";
import { useT } from "@/i18n";

function AuthLayout() {
  const { t } = useT();
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden p-6 lg:block">
        <div className="clay relative flex h-full flex-col justify-between overflow-hidden bg-gradient-to-br from-tint-pink via-tint-peach to-tint-lilac p-10">
          <AuthShowcase />
          {/* Soft fades so the logo and headline stay readable over the moving products */}
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-tint-pink/90 to-transparent" />
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-card via-card/80 to-transparent" />

          <div className="relative self-start rounded-full bg-card/80 py-2 pe-5 ps-2 shadow-clay-sm backdrop-blur-md">
            <BrandLogo />
          </div>
          <div className="relative max-w-md animate-fade-in-up space-y-4 rounded-clay bg-card/70 p-8 shadow-clay backdrop-blur-xl [animation-delay:200ms]">
            <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-xs font-bold uppercase tracking-widest text-primary">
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
