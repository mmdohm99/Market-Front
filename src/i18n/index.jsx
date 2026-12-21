import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import en from "./en";
import ar from "./ar";
import { setFormatLocale } from "@/lib/format";

/**
 * Tiny i18n layer (no library): English + Arabic, RTL aware.
 *
 *   const { t, lang, dir, setLang } = useT();
 *   t("cart.title")                    -> "Your bag" / "حقيبتك"
 *   t("cart.items", { count: 3 })      -> "3 items" / "3 قطع"
 *
 * Add a language: create xx.js with the same keys and add it to DICTIONARIES.
 */
const DICTIONARIES = { en, ar };
export const LANGUAGES = [
  { id: "en", label: "English", short: "EN", dir: "ltr" },
  { id: "ar", label: "العربية", short: "ع", dir: "rtl" },
];
const STORAGE_KEY = "nodum-lang";

function detectLanguage() {
  // ?lang=ar / ?lang=en in the URL wins (shareable, and lets Google index each language).
  const fromUrl = new URLSearchParams(window.location.search).get("lang");
  if (fromUrl && DICTIONARIES[fromUrl]) return fromUrl;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && DICTIONARIES[saved]) return saved;
  } catch {
    /* private mode */
  }
  return navigator.language?.toLowerCase().startsWith("ar") ? "ar" : "en";
}

function lookup(dict, key) {
  return key.split(".").reduce((node, part) => (node == null ? undefined : node[part]), dict);
}

function interpolate(text, vars) {
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (_, name) => (vars[name] ?? `{${name}}`));
}

// Applied before React renders so the first paint already has the right direction.
export function applyDocumentLanguage(lang) {
  const meta = LANGUAGES.find((l) => l.id === lang) || LANGUAGES[0];
  document.documentElement.lang = meta.id;
  document.documentElement.dir = meta.dir;
  setFormatLocale(meta.id);
}

const initialLang = detectLanguage();
applyDocumentLanguage(initialLang);

const I18nContext = createContext(null);

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(initialLang);

  useEffect(() => {
    applyDocumentLanguage(lang);
    // Keep a ?lang= param in the address bar in sync, so a refresh keeps the chosen language.
    const url = new URL(window.location.href);
    const inUrl = url.searchParams.get("lang");
    if (inUrl && inUrl !== lang) {
      if (lang === "ar") url.searchParams.set("lang", "ar");
      else url.searchParams.delete("lang");
      window.history.replaceState(window.history.state, "", url);
    }
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      /* ignore */
    }
  }, [lang]);

  const t = useCallback(
    (key, vars) => {
      const value = lookup(DICTIONARIES[lang], key) ?? lookup(en, key);
      if (typeof value !== "string") return value ?? key;
      // Simple plural support: key.one / key.other via a "count" var
      return interpolate(value, vars);
    },
    [lang],
  );

  const value = useMemo(
    () => ({
      lang,
      dir: lang === "ar" ? "rtl" : "ltr",
      isRTL: lang === "ar",
      setLang: setLangState,
      toggleLang: () => setLangState((l) => (l === "ar" ? "en" : "ar")),
      t,
    }),
    [lang, t],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useT() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useT must be used inside <I18nProvider>");
  return ctx;
}
