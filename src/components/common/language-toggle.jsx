import { Languages } from "lucide-react";
import { useT } from "@/i18n";
import { cn } from "@/lib/utils";

/** EN ⇄ ع switch. `full` shows the language name instead of the short code. */
function LanguageToggle({ className, full = false }) {
  const { lang, toggleLang, t } = useT();
  const next = lang === "ar" ? { short: "EN", label: "English" } : { short: "ع", label: "العربية" };
  return (
    <button
      type="button"
      onClick={toggleLang}
      aria-label={`${t("common.language")}: ${next.label}`}
      title={next.label}
      className={cn(
        "btn-icon-soft grid h-11 min-w-11 place-items-center gap-2 rounded-full px-3 text-sm font-bold",
        full && "flex",
        className,
      )}
    >
      {full ? (
        <>
          <Languages className="h-4 w-4" /> {next.label}
        </>
      ) : (
        <span className={next.short === "ع" ? "font-arabic text-base leading-none" : "leading-none"}>{next.short}</span>
      )}
    </button>
  );
}

export default LanguageToggle;
