import { useSelector } from "react-redux";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n";

const toList = (value) => (value ? value.split(",").filter(Boolean) : []);

function FilterGroup({ title, name, options, selected, onToggle }) {
  if (!options.length) return null;
  return (
    <fieldset className="space-y-3">
      <legend className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{title}</legend>
      {options.map((option) => {
        const id = `${name}-${option.slug}`;
        return (
          <div key={option._id} className="flex items-center gap-3">
            <Checkbox id={id} checked={selected.includes(option.slug)} onCheckedChange={() => onToggle(name, option.slug)} />
            <Label htmlFor={id} className="cursor-pointer text-sm font-medium">{option.name}</Label>
          </div>
        );
      })}
    </fieldset>
  );
}

/**
 * Filters live in the URL (?category=a,b&brand=c&minPrice=…), so results are
 * shareable, bookmarkable and survive refresh/back.
 */
function FilterPanel({ searchParams, setSearchParams }) {
  const { t } = useT();
  const { categories, brands } = useSelector((state) => state.storefront);
  const selectedCategories = toList(searchParams.get("category"));
  const selectedBrands = toList(searchParams.get("brand"));

  const update = (changes) => {
    const next = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(changes)) {
      if (value === "" || value === null || value === undefined) next.delete(key);
      else next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  const toggle = (name, slug) => {
    const current = name === "category" ? selectedCategories : selectedBrands;
    const next = current.includes(slug) ? current.filter((s) => s !== slug) : [...current, slug];
    update({ [name]: next.join(",") });
  };

  const hasFilters = ["category", "brand", "minPrice", "maxPrice", "inStock"].some((key) => searchParams.get(key));

  return (
    <div className="space-y-7">
      <FilterGroup title={t("listing.category")} name="category" options={categories} selected={selectedCategories} onToggle={toggle} />
      <FilterGroup title={t("listing.brand")} name="brand" options={brands} selected={selectedBrands} onToggle={toggle} />

      <fieldset className="space-y-3">
        <legend className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{t("listing.price")}</legend>
        <div className="grid grid-cols-2 gap-2">
          <Input
            type="number"
            inputMode="numeric"
            min={0}
            placeholder={t("listing.min")}
            aria-label={t("listing.minPrice")}
            defaultValue={searchParams.get("minPrice") || ""}
            onBlur={(e) => update({ minPrice: e.target.value })}
            className="h-11"
          />
          <Input
            type="number"
            inputMode="numeric"
            min={0}
            placeholder={t("listing.max")}
            aria-label={t("listing.maxPrice")}
            defaultValue={searchParams.get("maxPrice") || ""}
            onBlur={(e) => update({ maxPrice: e.target.value })}
            className="h-11"
          />
        </div>
      </fieldset>

      <div className="flex items-center gap-3">
        <Checkbox
          id="in-stock"
          checked={searchParams.get("inStock") === "true"}
          onCheckedChange={(checked) => update({ inStock: checked ? "true" : "" })}
        />
        <Label htmlFor="in-stock" className="cursor-pointer text-sm font-medium">{t("listing.inStock")}</Label>
      </div>

      {hasFilters && (
        <Button
          variant="soft"
          className="w-full"
          onClick={() => update({ category: "", brand: "", minPrice: "", maxPrice: "", inStock: "" })}
        >
          {t("listing.clearFilters")}
        </Button>
      )}
    </div>
  );
}

export default FilterPanel;
