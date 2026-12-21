import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Loader2, Search } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useDebounce } from "@/hooks/use-debounce";
import { useQuery } from "@/hooks/use-query";
import SmartImage from "@/components/common/smart-image";
import Price from "@/components/common/price";
import { useT } from "@/i18n";

/**
 * Live search: suggestions appear while typing (debounced, cached),
 * Enter opens the full results page. Opens with Ctrl/⌘ + K too.
 */
function SearchCommand({ open, onOpenChange }) {
  const { t } = useT();
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState("");
  const term = useDebounce(keyword.trim(), 250);
  const inputRef = useRef(null);

  const { data, isFetching } = useQuery("/shop/products/get", {
    params: { keyword: term, limit: 6 },
    enabled: open && term.length >= 2,
  });
  const results = term.length >= 2 ? data?.data || [] : [];

  useEffect(() => {
    const onKey = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        onOpenChange(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onOpenChange]);

  const go = (path) => {
    onOpenChange(false);
    setKeyword("");
    navigate(path);
  };

  const submit = (event) => {
    event.preventDefault();
    if (keyword.trim()) go(`/shop/listing?keyword=${encodeURIComponent(keyword.trim())}`);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="top-[12%] max-w-xl translate-y-0 gap-0 p-3 sm:top-[15%]"
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          inputRef.current?.focus();
        }}
      >
        <DialogTitle className="sr-only">{t("search.title")}</DialogTitle>
        <form onSubmit={submit} className="flex items-center gap-3 rounded-2xl bg-input px-4 shadow-clay-inset">
          {isFetching ? <Loader2 className="h-5 w-5 animate-spin text-primary" /> : <Search className="h-5 w-5 text-muted-foreground" />}
          <input
            ref={inputRef}
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder={t("search.placeholder")}
            className="h-14 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground/70"
            aria-label={t("search.title")}
          />
        </form>

        <div className="mt-2 max-h-[55vh] overflow-y-auto">
          {results.map((product, i) => (
            <button
              key={product._id}
              style={{ animationDelay: `${i * 40}ms` }}
              type="button"
              onClick={() => go(`/shop/product/${product._id}`)}
              className="flex w-full items-center gap-3 animate-fade-in-up rounded-2xl p-2 text-start transition hover:bg-primary/5"
            >
              <SmartImage src={product.image} alt="" width={120} className="h-14 w-14 shrink-0 rounded-xl" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{product.title}</p>
                <p className="truncate text-xs text-muted-foreground">{product.category?.name}</p>
              </div>
              <Price price={product.price} salePrice={product.salePrice} size="sm" />
            </button>
          ))}

          {term.length >= 2 && !isFetching && results.length === 0 && (
            <p className="px-3 py-8 text-center text-sm text-muted-foreground">{t("search.noResults", { term })}</p>
          )}

          {results.length > 0 && (
            <button
              type="button"
              onClick={submit}
              className="mt-1 flex w-full items-center justify-between rounded-2xl px-3 py-3 text-sm font-semibold text-primary hover:bg-primary/5"
            >
              {t("search.seeAll", { term: keyword.trim() })} <ArrowRight className="rtl-flip h-4 w-4" />
            </button>
          )}

          {term.length < 2 && (
            <p className="px-3 py-6 text-center text-xs text-muted-foreground">
              {t("search.hint")}
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default SearchCommand;
