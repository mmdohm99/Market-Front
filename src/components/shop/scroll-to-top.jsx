import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { ArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n";

const SHOW_AFTER = 500; // px scrolled before the button appears
const SIZE = 52;
const STROKE = 3;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * Floating "back to top" button: a frosted circle whose pink ring fills as you
 * scroll down the page. Hover fills it with the brand gradient.
 * Phones: sits above the bottom dock (and above the sticky buy bar on product pages).
 */
function ScrollToTop() {
  const { t } = useT();
  const { pathname } = useLocation();
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setVisible(window.scrollY > SHOW_AFTER);
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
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
      style={{ width: SIZE, height: SIZE }}
      className={cn(
        "group fixed end-4 z-40 grid place-items-center rounded-full bg-card/80 text-primary shadow-clay backdrop-blur-xl",
        "transition-all duration-500 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 active:scale-95 lg:bottom-8 lg:end-8",
        onProductPage ? "bottom-[10.25rem]" : "bottom-[6.25rem]",
        visible ? "translate-y-0 scale-100 opacity-100" : "pointer-events-none translate-y-6 scale-75 opacity-0",
      )}
    >
      {/* Pink fill that grows in on hover */}
      <span
        aria-hidden
        className="absolute inset-[5px] scale-0 rounded-full bg-primary bg-brand-button opacity-0 transition-all duration-500 [transition-timing-function:var(--ease-elegant)] group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100"
      />

      {/* Scroll-progress ring */}
      <svg aria-hidden className="absolute inset-0 -rotate-90" width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
        <circle cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} fill="none" stroke="currentColor" strokeOpacity={0.15} strokeWidth={STROKE} />
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          stroke="currentColor"
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - progress)}
          className="transition-[stroke-dashoffset] duration-150 ease-out"
        />
      </svg>

      <ArrowUp
        strokeWidth={2.5}
        className="relative h-5 w-5 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:text-primary-foreground group-focus-visible:text-primary-foreground"
      />
    </button>
  );
}

export default ScrollToTop;
