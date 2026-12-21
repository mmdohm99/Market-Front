import { Suspense, useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { useDispatch } from "react-redux";
import { ensureStorefront } from "@/store/storefront-slice";
import PageLoader from "@/components/common/page-loader";
import ErrorBoundary from "@/components/common/error-boundary";
import PageTransition from "@/components/common/page-transition";
import { useT } from "@/i18n";
import AnnouncementBar from "./announcement-bar";
import ShopHeader from "./header";
import ShopFooter from "./footer";
import BottomDock from "./bottom-dock";
import ScrollToTop from "./scroll-to-top";
import CartDrawer from "./cart-drawer";
import SearchCommand from "./search-command";

function ShopLayout() {
  const { t } = useT();
  const dispatch = useDispatch();
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    dispatch(ensureStorefront());
  }, [dispatch]);

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-card focus:px-4 focus:py-2 focus:shadow-clay">
        {t("nav.skip")}
      </a>
      <AnnouncementBar />
      <ShopHeader onSearch={() => setSearchOpen(true)} />
      <main id="main" className="flex-1">
        <ErrorBoundary>
          <Suspense fallback={<PageLoader fullScreen={false} />}>
            <PageTransition>
              <Outlet />
            </PageTransition>
          </Suspense>
        </ErrorBoundary>
      </main>
      <ShopFooter />
      <ScrollToTop />
      <BottomDock onSearch={() => setSearchOpen(true)} />
      <CartDrawer />
      <SearchCommand open={searchOpen} onOpenChange={setSearchOpen} />
    </div>
  );
}

export default ShopLayout;
