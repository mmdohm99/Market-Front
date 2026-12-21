import { useLayoutEffect, useRef, useState } from "react";

/**
 * Measures the active item inside a container so a single "pill" can glide
 * between items (sidebar, bottom dock, header links, tab groups).
 *
 *   const { containerRef, style } = useSlidingIndicator(activeKey);
 *   <nav ref={containerRef} className="relative">
 *     <span className="absolute ..." style={style} />
 *     <a data-active={isActive}>…</a>
 *   </nav>
 *
 * The active item is the element matching `selector` (default: [data-active="true"]
 * or [aria-current="page"] or [data-state="active"]). Re-measures on resize,
 * language/direction change and when `deps` change.
 */
const DEFAULT_SELECTOR = '[data-active="true"], [aria-current="page"], [data-state="active"], [aria-checked="true"], [aria-selected="true"]';

export function useSlidingIndicator(deps = [], selector = DEFAULT_SELECTOR) {
  const containerRef = useRef(null);
  const [rect, setRect] = useState(null);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const measure = () => {
      const active = container.querySelector(selector);
      if (!active) return setRect(null);
      setRect({
        left: active.offsetLeft,
        top: active.offsetTop,
        width: active.offsetWidth,
        height: active.offsetHeight,
      });
    };

    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(container);
    // Radix tabs flip data-state without re-rendering our component.
    const mutations = new MutationObserver(measure);
    mutations.observe(container, { subtree: true, attributes: true, attributeFilter: ["data-state", "aria-current", "data-active", "aria-checked", "aria-selected"] });
    window.addEventListener("resize", measure);
    return () => {
      resize.disconnect();
      mutations.disconnect();
      window.removeEventListener("resize", measure);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  const style = rect
    ? {
        transform: `translate(${rect.left}px, ${rect.top}px)`,
        width: rect.width,
        height: rect.height,
        opacity: 1,
      }
    : { opacity: 0, width: 0, height: 0 };

  return { containerRef, style, ready: Boolean(rect) };
}

/** Shared classes for the gliding pill. */
export const indicatorClass =
  "pointer-events-none absolute left-0 top-0 z-0 transition-[transform,width,height,opacity] duration-500 ease-[cubic-bezier(0.22,1.2,0.36,1)]";
