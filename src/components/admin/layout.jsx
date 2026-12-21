import { Suspense, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  BarChart3,
  ExternalLink,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  Menu,
  MessageSquareText,
  Package,
  ShoppingCart,
  Store,
  TicketPercent,
  Users,
} from "lucide-react";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import ThemeToggle from "@/components/shop/theme-toggle";
import LanguageToggle from "@/components/common/language-toggle";
import PageLoader from "@/components/common/page-loader";
import PageTransition from "@/components/common/page-transition";
import ErrorBoundary from "@/components/common/error-boundary";
import { useSlidingIndicator, indicatorClass } from "@/hooks/use-sliding-indicator";
import { logoutUser } from "@/store/auth-slice";
import { useT } from "@/i18n";
import { cn } from "@/lib/utils";

/** Labels are i18n keys, resolved at render. */
export const ADMIN_NAV = [
  { group: "overview", items: [
    { to: "/admin/dashboard", key: "dashboard", icon: LayoutDashboard },
    { to: "/admin/analytics", key: "analytics", icon: BarChart3 },
  ] },
  { group: "sales", items: [
    { to: "/admin/orders", key: "orders", icon: ShoppingCart },
    { to: "/admin/customers", key: "customers", icon: Users },
    { to: "/admin/coupons", key: "coupons", icon: TicketPercent },
  ] },
  { group: "catalog", items: [
    { to: "/admin/products", key: "products", icon: Package },
    { to: "/admin/catalog", key: "catalog", icon: LayoutGrid },
    { to: "/admin/reviews", key: "reviews", icon: MessageSquareText },
  ] },
  { group: "website", items: [
    { to: "/admin/storefront", key: "storefront", icon: Store },
  ] },
];

function Sidebar({ onNavigate }) {
  const { t, lang } = useT();
  const { pathname } = useLocation();
  // One clay pill glides between links instead of each link toggling its own background.
  const { containerRef, style } = useSlidingIndicator([pathname, lang]);

  return (
    <nav ref={containerRef} className="relative flex h-full flex-col gap-6 overflow-y-auto p-5" aria-label={t("admin.studio")}>
      <span aria-hidden className={cn(indicatorClass, "rounded-2xl bg-card shadow-clay-sm")} style={style} />

      <Link to="/admin/dashboard" onClick={onNavigate} className="relative z-10 flex items-center gap-3 px-2">
        <span className="grid h-10 w-10 place-items-center rounded-[0.9rem] bg-primary bg-brand-button font-heading text-xl font-bold text-primary-foreground shadow-clay-primary">N</span>
        <span className="leading-tight">
          <span className="block font-heading text-lg font-bold">Nodum</span>
          <span className="block text-xs font-semibold text-muted-foreground">{t("admin.studio")}</span>
        </span>
      </Link>

      {ADMIN_NAV.map(({ group, items }) => (
        <div key={group} className="space-y-1">
          <p className="px-3 pb-1 text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">{t(`admin.groups.${group}`)}</p>
          {items.map(({ to, key, icon: Icon }) => {
            const active = pathname === to || pathname.startsWith(`${to}/`);
            return (
              <NavLink
                key={to}
                to={to}
                onClick={onNavigate}
                data-active={active}
                className={cn(
                  "group relative z-10 flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold transition-[color,transform] duration-300",
                  active
                    ? "text-primary"
                    : "text-muted-foreground hover:translate-x-1 hover:text-foreground rtl:hover:-translate-x-1",
                )}
              >
                <span
                  className={cn(
                    "grid h-8 w-8 place-items-center rounded-xl transition-colors duration-300",
                    active ? "bg-primary bg-brand-button text-primary-foreground shadow-clay-primary" : "group-hover:bg-card/70",
                  )}
                >
                  {/* key forces a remount so the pop replays on every navigation */}
                  <Icon key={active ? pathname : "idle"} className={cn("h-[18px] w-[18px]", active && "animate-icon-pop")} />
                </span>
                {t(`admin.nav.${key}`)}
              </NavLink>
            );
          })}
        </div>
      ))}

      <a
        href="/shop/home"
        target="_blank"
        rel="noreferrer"
        className="relative z-10 mt-auto flex items-center gap-3 rounded-2xl bg-tint-lilac px-3 py-3 text-sm font-semibold transition hover:-translate-y-0.5"
      >
        <ExternalLink className="h-4 w-4 rtl-flip" /> {t("admin.viewStore")}
      </a>
    </nav>
  );
}

function AdminLayout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t, isRTL } = useT();
  const user = useSelector((state) => state.auth.user);
  const [open, setOpen] = useState(false);

  const signOut = async () => {
    await dispatch(logoutUser());
    navigate("/auth/login", { replace: true });
  };

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 p-3 lg:block">
        <div className="h-full rounded-clay bg-muted/70 shadow-clay-inset">
          <Sidebar />
        </div>
      </aside>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side={isRTL ? "right" : "left"} className="bg-background p-0">
          <SheetTitle className="sr-only">{t("nav.menu")}</SheetTitle>
          <Sidebar onNavigate={() => setOpen(false)} />
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 px-3 pt-3 sm:px-5">
          <div className="flex h-16 items-center gap-3 rounded-[1.6rem] bg-card/85 px-3 shadow-clay-sm backdrop-blur-xl sm:px-4">
            <button type="button" onClick={() => setOpen(true)} aria-label={t("nav.openMenu")} className="grid h-11 w-11 place-items-center rounded-2xl lg:hidden">
              <Menu className="h-5 w-5" />
            </button>
            <p className="hidden text-sm text-muted-foreground sm:block">
              {t("admin.signedInAs")} <span className="font-semibold text-foreground">{user?.userName}</span>
            </p>
            <div className="ms-auto flex items-center gap-2">
              <LanguageToggle />
              <ThemeToggle />
              <Button variant="outline" onClick={signOut}>
                <LogOut className="rtl-flip" /> <span className="hidden sm:inline">{t("nav.signOut")}</span>
              </Button>
            </div>
          </div>
        </header>
        <main className="flex-1 p-3 pb-10 sm:p-5">
          <ErrorBoundary>
            <Suspense fallback={<PageLoader fullScreen={false} />}>
              <PageTransition>
                <Outlet />
              </PageTransition>
            </Suspense>
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
