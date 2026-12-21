import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { ArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n";

const SHOW_AFTER = 500; // px scrolled before the button appears

/**
 * Floating "back to top" arrow in the bottom corner of the screen.
 * Phones: sits above the bottom dock (and above the sticky buy bar on product pages).
 */
function ScrollToTop() {
  const { t } = useT();
  const { pathname } = useLocation();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setVisible(window.scrollY > SHOW_AFTER);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const scrollUp = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

  const onProductPage = pathname.startsWith("/shop/product");

  return (
    <button
      type="button"
      onClick={scrollUp}
      aria-label={t("footer.backToTop")}
      title={t("footer.backToTop")}
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      className={cn(
        "group fixed end-4 z-40 grid h-12 w-12 place-items-center rounded-2xl bg-primary bg-brand-button text-primary-foreground shadow-clay-primary transition-all duration-300 hover:-translate-y-0.5 active:shadow-clay-pressed lg:bottom-6 lg:end-6",
        onProductPage ? "bottom-[10.25rem]" : "bottom-[6.25rem]",
        visible ? "translate-y-0 scale-100 opacity-100" : "pointer-events-none translate-y-4 scale-90 opacity-0",
      )}
    >
      <ArrowUp className="h-5 w-5 transition-transform group-hover:-translate-y-0.5" />
    </button>
  );
}

export default ScrollToTop;
