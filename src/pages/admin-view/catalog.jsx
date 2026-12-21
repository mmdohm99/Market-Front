import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PageHeader from "@/components/admin/page-header";
import EntityManager from "@/components/admin/entity-manager";
import SmartImage from "@/components/common/smart-image";
import { useT } from "@/i18n";

const thumb = (src, className = "h-11 w-11") =>
  src ? <SmartImage src={src} alt="" width={120} className={`${className} rounded-xl`} /> : <span className={`${className} grid place-items-center rounded-xl bg-muted text-xs text-muted-foreground`}>—</span>;

const TABS = ["categories", "brands", "banners"];

/** Entity-manager configs for the three catalog tabs, translated with t(). */
export function buildCatalogConfigs(t) {
  const c = (key) => t(`admin.catalog.${key}`);
  const noun = (key) => c(key).toLowerCase();
  const common = [
    { name: "order", label: c("order"), type: "number", hint: c("orderHint"), defaultValue: 0 },
    { name: "isActive", label: c("visibleInStore"), type: "checkbox", defaultValue: true },
  ];

  return {
    categories: {
      endpoint: "/admin/categories",
      title: c("categories"),
      description: c("categoriesText"),
      singular: noun("category"),
      fields: [
        { name: "name", label: c("name"), required: true },
        { name: "icon", label: c("icon"), placeholder: "👗" },
        { name: "description", label: c("description"), type: "textarea" },
        { name: "image", label: c("image"), type: "image", aspect: "aspect-square max-w-48" },
        ...common,
      ],
      columns: [
        { label: c("category"), render: (x) => <div className="flex items-center gap-3">{thumb(x.image)}<span className="font-medium">{x.icon} {x.name}</span></div> },
        { label: c("slug"), className: "hidden md:table-cell text-muted-foreground", render: (x) => x.slug },
        { label: c("order"), className: "hidden sm:table-cell", render: (x) => x.order },
      ],
    },
    brands: {
      endpoint: "/admin/brands",
      title: c("brands"),
      description: c("brandsText"),
      singular: noun("brand"),
      fields: [
        { name: "name", label: c("name"), required: true },
        { name: "icon", label: c("icon") },
        { name: "description", label: c("description"), type: "textarea" },
        { name: "logo", label: c("logo"), type: "image", aspect: "aspect-[3/1] max-w-64" },
        ...common,
      ],
      columns: [
        { label: c("brand"), render: (x) => <div className="flex items-center gap-3">{thumb(x.logo)}<span className="font-medium">{x.name}</span></div> },
        { label: c("slug"), className: "hidden md:table-cell text-muted-foreground", render: (x) => x.slug },
        { label: c("order"), className: "hidden sm:table-cell", render: (x) => x.order },
      ],
    },
    banners: {
      endpoint: "/admin/banners",
      title: c("bannersTitle"),
      description: c("bannersText"),
      singular: noun("banner"),
      fields: [
        { name: "title", label: c("titleField"), required: true },
        { name: "link", label: c("link"), placeholder: "/shop/listing?category=dresses" },
        { name: "description", label: c("subtitleField"), type: "textarea" },
        { name: "image", label: c("image"), type: "image", required: true, aspect: "aspect-video" },
        ...common,
      ],
      columns: [
        { label: c("banner"), render: (x) => <div className="flex items-center gap-3">{thumb(x.image, "h-12 w-20")}<span className="font-medium">{x.title}</span></div> },
        { label: c("link"), className: "hidden md:table-cell text-muted-foreground", render: (x) => <span dir="ltr">{x.link || "—"}</span> },
      ],
    },
  };
}

function AdminCatalog() {
  const { t } = useT();
  const [searchParams, setSearchParams] = useSearchParams();
  const configs = useMemo(() => buildCatalogConfigs(t), [t]);
  const tab = TABS.includes(searchParams.get("tab")) ? searchParams.get("tab") : "categories";

  return (
    <div>
      <PageHeader title={t("admin.catalog.title")} description={t("admin.catalog.subtitle")} />
      <Tabs value={tab} onValueChange={(value) => setSearchParams({ tab: value }, { replace: true })}>
        <TabsList>
          {TABS.map((key) => (
            <TabsTrigger key={key} value={key}>{t(`admin.catalog.${key}`)}</TabsTrigger>
          ))}
        </TabsList>
        {TABS.map((key) => (
          <TabsContent key={key} value={key}>
            <EntityManager config={configs[key]} />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}

export default AdminCatalog;
