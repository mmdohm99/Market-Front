import { useState } from "react";
import { useSelector } from "react-redux";
import { Sparkles, X } from "lucide-react";
import { ANNOUNCEMENT_DISMISS_KEY } from "@/lib/constants";
import { useT } from "@/i18n";

function AnnouncementBar() {
  const { t } = useT();
  const announcement = useSelector((state) => state.storefront.announcement);
  const text = announcement?.text?.trim();
  const [dismissedText, setDismissedText] = useState(() => sessionStorage.getItem(ANNOUNCEMENT_DISMISS_KEY));

  if (!announcement?.isEnabled || !text || dismissedText === text) return null;

  const dismiss = () => {
    sessionStorage.setItem(ANNOUNCEMENT_DISMISS_KEY, text);
    setDismissedText(text);
  };

  return (
    <div className="relative animate-fade-in bg-primary bg-brand-button text-primary-foreground">
      <div className="container-page flex min-h-10 items-center justify-center gap-2 py-2 pe-10 ps-10 text-center text-sm font-semibold">
        <Sparkles className="h-4 w-4 shrink-0" aria-hidden />
        <p dir="auto" className="font-arabic">{text}</p>
      </div>
      <button
        type="button"
        onClick={dismiss}
        aria-label={t("announcement.dismiss")}
        className="absolute end-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full transition hover:bg-white/15"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

export default AnnouncementBar;
