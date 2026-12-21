import { useT } from "@/i18n";
import { RouteLoading } from "./top-progress";

/**
 * Brand splash used while the session is checked (full screen) and as the
 * fallback while a lazy page downloads (inline). Also drives the top progress bar.
 */
function PageLoader({ fullScreen = true }) {
  const { t } = useT();
  return (
    <RouteLoading>
      <div
        role="status"
        aria-live="polite"
        className={fullScreen ? "fixed inset-0 z-[60] grid place-items-center bg-background" : "grid min-h-[55vh] place-items-center animate-fade-in"}
      >
        <div className="flex flex-col items-center gap-6">
          <div className="relative grid h-24 w-24 place-items-center">
            <span className="absolute inset-0 animate-blob-morph bg-gradient-to-br from-tint-pink via-tint-peach to-tint-lilac shadow-clay" />
            <span className="absolute inset-3 animate-ping rounded-full bg-primary/10" />
            <span className="relative grid h-14 w-[4.75rem] animate-float place-items-center rounded-[1.2rem] bg-card shadow-clay">
              <img src="/nodum-mark.png" alt="" width={334} height={190} className="h-auto w-14 select-none" draggable={false} />
            </span>
          </div>
          {fullScreen && (
            <div className="flex flex-col items-center gap-3">
              <p className="font-heading text-lg font-semibold tracking-tight">{t("common.store")}</p>
              <div className="h-1.5 w-40 overflow-hidden rounded-full bg-input shadow-clay-inset">
                <div className="h-full origin-[inline-start] animate-splash-fill rounded-full bg-brand rtl:origin-right ltr:origin-left" />
              </div>
            </div>
          )}
          <span className="sr-only">{t("common.loading")}</span>
        </div>
      </div>
    </RouteLoading>
  );
}

export default PageLoader;
