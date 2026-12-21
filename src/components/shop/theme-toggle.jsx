import { useState } from "react";
import { Moon, Sun } from "lucide-react";
import { toggleDarkMode } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n";

function ThemeToggle({ className }) {
  const { t } = useT();
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains("dark"));
  return (
    <button
      type="button"
      onClick={() => setIsDark(toggleDarkMode())}
      aria-label={isDark ? t("common.lightMode") : t("common.darkMode")}
      className={cn("grid h-11 w-11 place-items-center rounded-2xl bg-card shadow-clay-sm transition hover:-translate-y-0.5 hover:text-primary active:shadow-clay-pressed", className)}
    >
      {isDark ? <Sun key="sun" className="h-5 w-5 animate-icon-pop" /> : <Moon key="moon" className="h-5 w-5 animate-icon-pop" />}
    </button>
  );
}

export default ThemeToggle;
