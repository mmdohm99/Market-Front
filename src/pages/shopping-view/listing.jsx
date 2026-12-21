import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { SearchX, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ProductGrid } from "@/components/shop/product-card";
import FilterPanel from "@/components/shop/filter-panel";
import EmptyState from "@/components/common/empty-state";
import { useQuery } from "@/hooks/use-query";
import { SORT_OPTIONS } from "@/lib/constants";
import Seo, { breadcrumbSchema } from "@/components/seo/Seo";
import { absoluteUrl } from "@/lib/seo-config";
import { useT } from "@/i18n";

const PAGE_SIZE = 24;
const FILTER_KEYS = ["category", "brand", "keyword", "sortBy", "minPrice", "maxPrice", "inStock"];

function ShoppingListing() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { categories, brands } = useSelector((state) => state.storefront);
  const { t } = useT();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);

  const filters = useMemo(() => {
    const result = {};
    for (const key of FILTER_KEYS) {
      const value = searchParams.get(key);
      if (value) result[key] = value;
    }
    if (!result.sortBy) result.sortBy = "newest";
    return result;
  }, [searchParams]);
  const filterKey = JSON.stringify(filters);

  // New filters → start again from page 1.
  useEffect(() => {
    setPage(1);
    setItems([]);
    window.scrollTo({ top: 0 });
  }, [filterKey]);

  const { data, isLoading, isFetching, error } = useQuery("/shop/products/get", {
    params: { ...filters, page, limit: PAGE_SIZE },
    keepPreviousData: false,
  });

  useEffect(() => {
    if (!data?.data) return;
    setItems((prev) => (page === 1 ? data.data : [...prev, ...data.data.filter((p) => !prev.some((x) => x._id === p._id))]));
  }, [data, page]);

  const pagination = data?.pagination;
  const keyword = filters.keyword;

  const title = useMemo(() => {
    if (keyword) return t("listing.resultsFor", { keyword });
    const slugs = (filters.category || "").split(",").filter(Boolean);
    if (slugs.length === 1) return categories.find((c) => c.slug === slugs[0])?.name || t("nav.shop");
    const brandSlugs = (filters.brand || "").split(",").filter(Boolean);
    if (brandSlugs.length === 1 && !slugs.length) return brands.find((b) => b.slug === brandSlugs[0])?.name || t("nav.shop");
    return filters.sortBy === "bestselling" ? t("nav.bestSellers") : t("listing.allProducts");
  }, [keyword, filters, categories, brands, t]);

  // SEO: one category/brand = its own indexable page; searches and other filter mixes are noindex.
  const seo = useMemo(() => {
    const catSlugs = (filters.category || "").split(",").filter(Boolean);
    const brandSlugs = (filters.brand || "").split(",").filter(Boolean);
    const extraFilters = ["minPrice", "maxPrice", "inStock"].some((k) => filters[k]) || (filters.sortBy && filters.sortBy !== "bestselling");
    if (keyword) return { title: t("seo.search.title", { keyword }), description: t("seo.search.description", { keyword }), noindex: true };
    const single = catSlugs.length === 1 && !brandSlugs.length
      ? categories.find((c) => c.slug === catSlugs[0])
      : brandSlugs.length === 1 && !catSlugs.length
        ? brands.find((b) => b.slug === brandSlugs[0])
        : null;
    const noindex = extraFilters || catSlugs.length + brandSlugs.length > 1;
    if (single) {
      return {
        title: t("seo.category.title", { name: single.name }),
        description: single.description || t("seo.category.description", { name: single.name }),
        image: single.image || single.logo,
        noindex,
        crumb: { name: single.name, path: `/shop/listing?${catSlugs.length ? "category" : "brand"}=${single.slug}` },
      };
    }
    return { title: title === t("listing.allProducts") ? t("seo.listing.title") : title, description: t("seo.listing.description"), noindex };
  }, [filters, keyword, categories, brands, title, t]);

  const itemListSchema = useMemo(
    () =>
      items.length
        ? {
            "@type": "ItemList",
            itemListElement: items.slice(0, 24).map((p, i) => ({
              "@type": "ListItem",
              position: i + 1,
              url: absoluteUrl(`/shop/product/${p._id}`),
              name: p.title,
            })),
          }
        : null,
    [items],
  );

  const setParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next, { replace: true });
  };

  const activeChips = [
    ...(filters.category || "").split(",").filter(Boolean).map((slug) => ({ key: "category", slug, label: categories.find((c) => c.slug === slug)?.name || slug })),
    ...(filters.brand || "").split(",").filter(Boolean).map((slug) => ({ key: "brand", slug, label: brands.find((b) => b.slug === slug)?.name || slug })),
  ];

  const removeChip = ({ key, slug }) => {
    const rest = (filters[key] || "").split(",").filter((s) => s && s !== slug);
    setParam(key, rest.join(","));
  };

  const showSkeleton = isLoading && items.length === 0;

  return (
    <div className="container-page pt-8">
      <Seo
        title={seo.title}
        description={seo.description}
        image={seo.image}
        noindex={seo.noindex}
        jsonLd={[
          breadcrumbSchema([
            { name: t("nav.home"), path: "/shop/home" },
            { name: t("nav.shop"), path: "/shop/listing" },
            ...(seo.crumb ? [seo.crumb] : []),
          ]),
          seo.noindex ? null : itemListSchema,
        ]}
      />
      <div className="clay mb-8 flex flex-col gap-5 p-6 sm:p-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-primary">{t("common.store")}</p>
          <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">{title}</h1>
          <p className="mt-2 text-sm text-muted-foreground" aria-live="polite">
            {pagination ? t("listing.pieces", { count: pagination.total }) : t("listing.loading")}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="lg:hidden" onClick={() => setFiltersOpen(true)}>
            <SlidersHorizontal /> {t("listing.filters")}
          </Button>
          <Select value={filters.sortBy} onValueChange={(value) => setParam("sortBy", value)}>
            <SelectTrigger className="w-52" aria-label={t("listing.sort")}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="end">
              {SORT_OPTIONS.map((id) => (
                <SelectItem key={id} value={id}>{t(`sort.${id}`)}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        <aside className="hidden lg:block">
          <div className="clay sticky top-28 p-6">
            <FilterPanel searchParams={searchParams} setSearchParams={setSearchParams} />
          </div>
        </aside>

        <section aria-label={t("listing.products")}>
          {(activeChips.length > 0 || keyword) && (
            <div className="mb-5 flex flex-wrap gap-2">
              {keyword && (
                <button type="button" onClick={() => setParam("keyword", "")} className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-sm font-medium text-secondary-foreground shadow-clay-sm">
                  “{keyword}” <X className="h-3.5 w-3.5" />
                </button>
              )}
              {activeChips.map((chip) => (
                <button key={`${chip.key}-${chip.slug}`} type="button" onClick={() => removeChip(chip)} className="inline-flex items-center gap-1.5 rounded-full bg-tint-pink px-3 py-1.5 text-sm font-medium shadow-clay-sm">
                  {chip.label} <X className="h-3.5 w-3.5" />
                </button>
              ))}
            </div>
          )}

          {error && items.length === 0 ? (
            <EmptyState icon={SearchX} tone="red" title={t("listing.couldntLoad")} description={error} />
          ) : !showSkeleton && items.length === 0 && !isFetching ? (
            <EmptyState
              icon={SearchX}
              title={t("listing.nothing")}
              description={t("listing.nothingText")}
              action={<Button onClick={() => setSearchParams({}, { replace: true })}>{t("listing.clearAll")}</Button>}
            />
          ) : (
            <div className={isFetching && page === 1 && items.length ? "opacity-60 transition-opacity" : "transition-opacity"}>
              <ProductGrid products={items} isLoading={showSkeleton} className="md:grid-cols-2 xl:grid-cols-3" />
            </div>
          )}

          {pagination?.hasMore && (
            <div className="mt-10 flex flex-col items-center gap-2">
              <Button variant="outline" size="lg" loading={isFetching} onClick={() => setPage((p) => p + 1)}>
                {t("listing.loadMore")}
              </Button>
              <p className="text-xs text-muted-foreground">
                {t("listing.showing", { shown: items.length, total: pagination.total })}
              </p>
            </div>
          )}
        </section>
      </div>

      <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
        <SheetContent side="bottom" className="overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{t("listing.filters")}</SheetTitle>
          </SheetHeader>
          <FilterPanel searchParams={searchParams} setSearchParams={setSearchParams} />
          <Button size="lg" onClick={() => setFiltersOpen(false)}>
            {t("listing.showResults", { count: pagination?.total ?? "" })}
          </Button>
        </SheetContent>
      </Sheet>
    </div>
  );
}

export default ShoppingListing;
