import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * Fades its children in when they scroll into view. One shared observer,
 * no animation library, respects prefers-reduced-motion (see index.css).
 */
let observer;
function getObserver() {
  if (observer || typeof IntersectionObserver === "undefined") return observer;
  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      }
    },
    { rootMargin: "0px 0px -10% 0px", threshold: 0.05 },
  );
  return observer;
}

function Reveal({ as: Tag = "div", delay = 0, className, style, children, ...props }) {
  const ref = useRef(null);

  useEffect(() => {
    const node = ref.current;
    const obs = getObserver();
    if (!node) return undefined;
    if (!obs) {
      node.classList.add("is-visible");
      return undefined;
    }
    obs.observe(node);
    return () => obs.unobserve(node);
  }, []);

  return (
    <Tag ref={ref} className={cn("reveal", className)} style={{ transitionDelay: `${delay}ms`, ...style }} {...props}>
      {children}
    </Tag>
  );
}

export default Reveal;
