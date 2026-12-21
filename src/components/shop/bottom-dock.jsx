import { Link, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Home, LayoutGrid, Search, ShoppingBag, User } from "lucide-react";
import { selectCartCount, setCartOpen } from "@/store/cart-slice";
import { useT } from "@/i18n";
import { cn } from "@/lib/utils";
import { indicatorClass, useSlidingIndicator } from "@/hooks/use-sliding-indicator";

/**
 * Floating clay dock for thumbs on phones. A single raised pill glides to the
 * active tab; the active icon pops and its label slides in.
 */
function DockItem({ item, active }) {
  const Icon = item.icon;
  const content = (
    <>
      <span className="relative">
        <Icon key={active ? "on" : "off"} className={cn("h-5 w-5 transition-transform duration-300", active && "animate-icon-pop")} strokeWidth={active ? 2.4 : 2} />
        {item.badge > 0 && (
          <span
            key={item.badge}
            className="absolute -end-2.5 -top-2 grid h-[18px] min-w-[18px] animate-pop-in place-items-center rounded-full bg-primary bg-brand-button px-1 text-[10px] font-bold leading-none text-primary-foreground shadow-clay-sm ring-2 ring-card"
          >
            {item.badge > 99 ? "99+" : item.badge}
          </span>
        )}
      </span>
      <span
        className={cn(
          "text-[11px] font-semibold leading-none transition-all duration-300",
          active ? "translate-y-0 opacity-100" : "translate-y-0.5 opacity-70",
        )}
      >
        {item.label}
      </span>
    </>
  );
  const className = cn(
    "relative z-10 flex h-14 flex-1 flex-col items-center justify-center gap-1 rounded-2xl transition-colors duration-300 active:scale-95",
    active ? "text-primary" : "text-muted-foreground",
  );
  if (item.to) {
    return (
      <Link to={item.to} data-active={active} aria-current={active ? "page" : undefined} className={className}>
        {content}
      </Link>
    );
  }
  return (
    <button type="button" onClick={item.onClick} data-active={active} className={className}>
      {content}
    </button>
  );
}

function BottomDock({ onSearch }) {
  const { t } = useT();
  const dispatch = useDispatch();
  const { pathname } = useLocation();
  const count = useSelector(selectCartCount);
  const cartOpen = useSelector((state) => state.cart.isOpen);
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const isAdmin = useSelector((state) => state.auth.user?.role === "admin");

  const items = [
    { key: "home", to: "/shop/home", icon: Home, label: t("nav.home"), active: pathname === "/shop/home" },
    { key: "shop", to: "/shop/listing", icon: LayoutGrid, label: t("nav.shop"), active: pathname.startsWith("/shop/listing") || pathname.startsWith("/shop/product") },
    { key: "search", onClick: onSearch, icon: Search, label: t("nav.search"), active: false },
    { key: "bag", onClick: () => dispatch(setCartOpen(true)), icon: ShoppingBag, label: t("nav.bag"), active: Boolean(cartOpen), badge: count },
    {
      key: "account",
      to: isAdmin ? "/admin/dashboard" : isAuthenticated ? "/shop/account" : "/auth/login",
      icon: User,
      label: isAdmin ? t("nav.adminDashboard") : isAuthenticated ? t("nav.account") : t("nav.signIn"),
      active: pathname.startsWith("/shop/account"),
    },
  ];
  const activeKey = items.find((item) => item.active)?.key;
  const { containerRef, style } = useSlidingIndicator([activeKey, t], '[data-active="true"]');

  return (
    <nav
      ref={containerRef}
      aria-label={t("nav.quick")}
      className="fixed inset-x-3 bottom-3 z-40 flex gap-1 rounded-[1.6rem] bg-card/90 p-1.5 shadow-clay backdrop-blur-xl lg:hidden"
      style={{ marginBottom: "env(safe-area-inset-bottom)" }}
    >
      <span aria-hidden className={cn(indicatorClass, "rounded-2xl bg-primary/10 shadow-clay-sm ring-1 ring-primary/10")} style={style} />
      {items.map((item) => (
        <DockItem key={item.key} item={item} active={item.active} />
      ))}
    </nav>
  );
}

export default BottomDock;
