import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ChevronDown, LayoutDashboard, LogOut, Menu, Package, Search, ShoppingBag, User } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { logoutUser } from "@/store/auth-slice";
import { fetchCart, selectCartCount, setCartOpen } from "@/store/cart-slice";
import { getSocialIcon } from "@/components/common/social-icons";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n";
import LanguageToggle from "@/components/common/language-toggle";
import { indicatorClass, useSlidingIndicator } from "@/hooks/use-sliding-indicator";
import BrandLogo from "./brand-logo";
import ThemeToggle from "./theme-toggle";

const navLinkClass = ({ isActive }) =>
  cn(
    "relative z-10 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors duration-300",
    isActive ? "text-primary" : "text-muted-foreground hover:text-foreground",
  );

export function useSignOut() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  return async () => {
    await dispatch(logoutUser());
    dispatch(fetchCart());
    navigate("/shop/home");
  };
}

function CategoriesMenu({ categories }) {
  const { t, isRTL } = useT();
  if (!categories.length) return null;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="group relative z-10 flex items-center gap-1 rounded-xl px-3.5 py-2 text-sm font-semibold text-muted-foreground outline-none hover:text-foreground data-[state=open]:text-primary">
        {t("nav.categories")} <ChevronDown className="h-4 w-4 transition-transform duration-300 group-data-[state=open]:rotate-180" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align={isRTL ? "end" : "start"} className="grid w-72 grid-cols-2 gap-1">
        {categories.map((category) => (
          <DropdownMenuItem key={category._id} asChild>
            <Link to={`/shop/listing?category=${category.slug}`}>{category.name}</Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function AccountMenu() {
  const { t, isRTL } = useT();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const signOut = useSignOut();

  if (!isAuthenticated) {
    return (
      <Button asChild variant="outline" className="hidden sm:inline-flex">
        <Link to="/auth/login">
          <User /> {t("nav.signIn")}
        </Link>
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={t("nav.accountMenu")}
        className="hidden h-11 w-11 place-items-center rounded-2xl bg-secondary font-bold uppercase text-secondary-foreground shadow-clay-sm outline-none transition hover:-translate-y-0.5 sm:grid"
      >
        {user?.userName?.[0] || "U"}
      </DropdownMenuTrigger>
      <DropdownMenuContent align={isRTL ? "start" : "end"}>
        <DropdownMenuLabel>{t("nav.hi", { name: user?.userName })}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {user?.role === "admin" ? (
          <DropdownMenuItem asChild>
            <Link to="/admin/dashboard">
              <LayoutDashboard /> {t("nav.adminDashboard")}
            </Link>
          </DropdownMenuItem>
        ) : (
          <>
            <DropdownMenuItem asChild>
              <Link to="/shop/account">
                <Package /> {t("nav.myOrders")}
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link to="/shop/account?tab=addresses">
                <User /> {t("nav.addresses")}
              </Link>
            </DropdownMenuItem>
          </>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={signOut} className="text-destructive focus:bg-destructive/10 focus:text-destructive">
          <LogOut /> {t("nav.signOut")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function CartButton({ className }) {
  const { t } = useT();
  const dispatch = useDispatch();
  const count = useSelector(selectCartCount);
  return (
    <button
      type="button"
      onClick={() => dispatch(setCartOpen(true))}
      aria-label={t("nav.openBag", { count })}
      className={cn(
        "btn-glossy relative grid h-11 w-11 place-items-center rounded-full bg-primary bg-brand-button text-primary-foreground shadow-clay-primary transition-[transform,box-shadow] duration-500 [transition-timing-function:var(--ease-elegant)] hover:-translate-y-px active:scale-95 active:duration-150 active:shadow-clay-pressed",
        className,
      )}
    >
      <ShoppingBag className="h-5 w-5" />
      {count > 0 && (
        <span key={count} className="absolute -end-1.5 -top-1.5 grid h-6 min-w-6 animate-pop-in place-items-center rounded-full bg-card px-1 text-xs font-bold text-primary shadow-clay-sm">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </button>
  );
}

function MobileMenu({ open, onOpenChange }) {
  const { t, isRTL } = useT();
  const { categories, socialLinks } = useSelector((state) => state.storefront);
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const signOut = useSignOut();
  const close = () => onOpenChange(false);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side={isRTL ? "right" : "left"} className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="sr-only">{t("nav.menu")}</SheetTitle>
          <BrandLogo />
        </SheetHeader>

        <nav className="mt-2 grid gap-1" aria-label={t("nav.main")}>
          {[
            ["/shop/home", t("nav.home")],
            ["/shop/listing", t("nav.shopAll")],
            ["/shop/listing?sortBy=newest", t("nav.newArrivals")],
            ["/shop/listing?sortBy=bestselling", t("nav.bestSellers")],
          ].map(([to, label], i) => (
            <Link
              key={to}
              to={to}
              onClick={close}
              style={{ animationDelay: `${80 + i * 50}ms` }}
              className="animate-fade-in-up rounded-2xl px-4 py-3 font-semibold transition hover:bg-primary/5 hover:ps-6"
            >
              {label}
            </Link>
          ))}
        </nav>

        {categories.length > 0 && (
          <div>
            <p className="px-4 text-xs font-semibold uppercase tracking-widest text-muted-foreground">{t("nav.categories")}</p>
            <div className="mt-3 flex flex-wrap gap-2 px-2">
              {categories.map((category) => (
                <Link
                  key={category._id}
                  to={`/shop/listing?category=${category.slug}`}
                  onClick={close}
                  className="rounded-full bg-tint-pink px-4 py-2 text-sm font-medium shadow-clay-sm"
                >
                  {category.name}
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="mt-auto space-y-3 pt-4">
          <div className="grid grid-cols-2 gap-2">
            <LanguageToggle full className="w-full justify-center" />
            <ThemeToggle className="w-full" />
          </div>
          {isAuthenticated ? (
            <div className="grid gap-2">
              <Button asChild variant="outline" onClick={close}>
                {user?.role === "admin" ? (
                  <Link to="/admin/dashboard">
                    <LayoutDashboard /> {t("nav.adminDashboard")}
                  </Link>
                ) : (
                  <Link to="/shop/account">
                    <User /> {t("nav.accountOf", { name: user?.userName })}
                  </Link>
                )}
              </Button>
              <Button variant="ghost" onClick={() => { close(); signOut(); }} className="text-destructive">
                <LogOut /> {t("nav.signOut")}
              </Button>
            </div>
          ) : (
            <Button asChild className="w-full" onClick={close}>
              <Link to="/auth/login">{t("nav.signIn")}</Link>
            </Button>
          )}
          {socialLinks.length > 0 && (
            <div className="flex justify-center gap-2">
              {socialLinks.map((link) => {
                const Icon = getSocialIcon(link.platform);
                return (
                  <a key={link._id} href={link.url} target="_blank" rel="noreferrer" aria-label={link.label} className="grid h-10 w-10 place-items-center rounded-xl bg-card shadow-clay-sm">
                    <Icon className="h-4 w-4" />
                  </a>
                );
              })}
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

function DesktopNav({ categories }) {
  const { t } = useT();
  const { pathname, search } = useLocation();
  const onListing = pathname === "/shop/listing";
  const bestActive = onListing && search.includes("sortBy=bestselling");
  const links = [
    { to: "/shop/home", label: t("nav.home"), active: pathname === "/shop/home" },
    { to: "/shop/listing", label: t("nav.shop"), active: onListing && !bestActive },
  ];
  const { containerRef, style } = useSlidingIndicator([pathname, search, t], '[data-active="true"]');
  const linkProps = (active) => ({
    "data-active": active,
    "aria-current": active ? "page" : undefined,
    className: navLinkClass({ isActive: active }),
  });
  return (
    <nav ref={containerRef} className="relative hidden items-center gap-1 lg:flex" aria-label={t("nav.main")}>
      <span aria-hidden className={cn(indicatorClass, "rounded-xl bg-primary/10 shadow-clay-inset")} style={style} />
      {links.map((link) => (
        <Link key={link.to} to={link.to} {...linkProps(link.active)}>
          {link.label}
        </Link>
      ))}
      <CategoriesMenu categories={categories} />
      <Link to="/shop/listing?sortBy=bestselling" {...linkProps(bestActive)}>
        {t("nav.bestSellers")}
      </Link>
    </nav>
  );
}

function ShopHeader({ onSearch }) {
  const { t } = useT();
  const categories = useSelector((state) => state.storefront.categories);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-40 px-3 pt-3 sm:px-5">
        <div
          className={cn(
            "mx-auto flex h-16 max-w-7xl items-center gap-2 rounded-[1.6rem] px-3 transition-all duration-300 sm:px-4",
            scrolled ? "bg-card/90 shadow-clay backdrop-blur-xl" : "bg-card/60 shadow-clay-sm backdrop-blur",
          )}
        >
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label={t("nav.openMenu")}
            className="btn-icon-soft grid h-11 w-11 place-items-center rounded-full lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <BrandLogo className="me-2" />

          <DesktopNav categories={categories} />

          <div className="ms-auto flex items-center gap-2">
            <button
              type="button"
              onClick={onSearch}
              className="hidden h-11 items-center gap-3 rounded-full bg-input pe-2 ps-4 text-sm text-muted-foreground shadow-clay-inset md:flex md:w-56 lg:w-64"
            >
              <Search className="h-4 w-4" />
              <span className="flex-1 text-start">{t("search.short")}</span>
              <kbd className="rounded-full bg-card px-2 py-1 text-[10px] font-semibold shadow-clay-sm">Ctrl K</kbd>
            </button>
            <button type="button" onClick={onSearch} aria-label={t("nav.search")} className="btn-icon-soft grid h-11 w-11 place-items-center rounded-full md:hidden">
              <Search className="h-5 w-5" />
            </button>
            <LanguageToggle className="hidden sm:grid" />
            <ThemeToggle className="hidden sm:grid" />
            <AccountMenu />
            <CartButton />
          </div>
        </div>
      </header>
      <MobileMenu open={menuOpen} onOpenChange={setMenuOpen} />
    </>
  );
}

export default ShopHeader;
