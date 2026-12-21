import { useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";

/**
 * Re-mounts its children on every route change with a soft "rise + unblur"
 * entrance. Query-string changes (filters, tabs) don't re-animate the page.
 * Disabled automatically for visitors who prefer reduced motion (index.css).
 */
function PageTransition({ children, className }) {
  const { pathname } = useLocation();
  return (
    <div key={pathname} className={cn("animate-page-in", className)}>
      {children}
    </div>
  );
}

export default PageTransition;
