import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Eye, EyeOff, Package, Pencil, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/components/ui/use-toast";
import PageHeader from "@/components/admin/page-header";
import { MultiImageUploader } from "@/components/admin/image-uploader";
import Field from "@/components/common/field";
import Pagination from "@/components/common/pagination";
import EmptyState from "@/components/common/empty-state";
import SmartImage from "@/components/common/smart-image";
import Price from "@/components/common/price";
import { api, getErrorMessage } from "@/api/client";
import { useQuery, invalidateQueries } from "@/hooks/use-query";
import { useDebounce } from "@/hooks/use-debounce";
import { getProductImages, buildProductImagePayload } from "@/lib/product-images";
import { LOW_STOCK_THRESHOLD, SORT_OPTIONS } from "@/lib/constants";
import { useT } from "@/i18n";
import { useConfirm } from "@/components/common/confirm-dialog";

const emptyProduct = { title: "", description: "", category: "", brand: "", price: "", salePrice: "", totalStock: "", images: [] };

function ProductForm({ product, onClose, onSaved }) {
  const { toast } = useToast();
  const { t } = useT();
  const p = (key) => t(`admin.products.${key}`);
  const { data: categories } = useQuery("/admin/categories");
  const { data: brands } = useQuery("/admin/brands");
  const isNew = !product?._id;
  const [form, setForm] = useState(() =>
    isNew
      ? emptyProduct
      : {
          title: product.title || "",
          description: product.description || "",
          category: product.category?._id || product.category || "",
          brand: product.brand?._id || product.brand || "",
          price: product.price ?? "",
          salePrice: product.salePrice || "",
          totalStock: product.totalStock ?? "",
          images: getProductImages(product),
        },
  );
  const [saving, setSaving] = useState(false);
  const set = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e?.target ? e.target.value : e }));

  const save = async (event) => {
    event.preventDefault();
    if (!form.images.length) {
      toast({ title: t("checkout.addPhotoFirst"), variant: "destructive" });
      return;
    }
    setSaving(true);
    const [main, ...subs] = form.images;
    const body = {
      title: form.title,
      description: form.description,
      category: form.category,
      brand: form.brand,
      price: form.price,
      salePrice: form.salePrice || 0,
      totalStock: form.totalStock || 0,
      ...buildProductImagePayload(main, subs),
    };
    try {
      if (isNew) await api.post("/admin/products/add", body);
      else await api.put(`/admin/products/edit/${product._id}`, body);
      toast({ title: isNew ? p("added") : p("updated") });
      invalidateQueries("/shop/products");
      invalidateQueries("/admin/dashboard");
      onSaved();
    } catch (error) {
      toast({ title: t("common.couldntSave"), description: getErrorMessage(error), variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader><DialogTitle>{isNew ? p("new") : p("edit")}</DialogTitle></DialogHeader>
        <form onSubmit={save} className="space-y-4">
          <Field label={p("photos")} hint={p("photosHint")}>
            <MultiImageUploader images={form.images} onChange={(images) => setForm((p) => ({ ...p, images }))} />
          </Field>
          <Field id="p-title" label={p("title")} required>
            <Input id="p-title" required value={form.title} onChange={set("title")} />
          </Field>
          <Field id="p-desc" label={p("description")}>
            <Textarea id="p-desc" rows={4} value={form.description} onChange={set("description")} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="p-category" label={p("category")} required>
              <Select value={form.category} onValueChange={set("category")}>
                <SelectTrigger id="p-category"><SelectValue placeholder={p("chooseCategory")} /></SelectTrigger>
                <SelectContent>{(categories?.data || []).map((c) => <SelectItem key={c._id} value={c._id}>{c.name}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <Field id="p-brand" label={p("brand")} hint={p("brandOptional")}>
              <Select value={form.brand || "none"} onValueChange={(value) => set("brand")(value === "none" ? "" : value)}>
                <SelectTrigger id="p-brand"><SelectValue placeholder={p("chooseBrand")} /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">{p("noBrand")}</SelectItem>
                  {(brands?.data || []).map((b) => <SelectItem key={b._id} value={b._id}>{b.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field id="p-price" label={p("priceEgp")} required>
              <Input id="p-price" type="number" min="0" step="any" required value={form.price} onChange={set("price")} />
            </Field>
            <Field id="p-sale" label={p("salePrice")} hint={p("salePriceHint")}>
              <Input id="p-sale" type="number" min="0" step="any" value={form.salePrice} onChange={set("salePrice")} />
            </Field>
            <Field id="p-stock" label={p("stock")} required>
              <Input id="p-stock" type="number" min="0" step="1" required value={form.totalStock} onChange={set("totalStock")} />
            </Field>
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose}>{t("common.cancel")}</Button>
            <Button type="submit" loading={saving}>{isNew ? p("add") : p("saveChanges")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function StockBadge({ stock }) {
  const { t } = useT();
  if (stock <= 0) return <Badge variant="destructive">{t("product.soldOut")}</Badge>;
  if (stock <= LOW_STOCK_THRESHOLD) return <Badge variant="warning">{t("admin.dashboard.left", { count: stock })}</Badge>;
  return <span className="tabular-nums">{stock}</span>;
}

function AdminProducts() {
  const { toast } = useToast();
  const { t } = useT();
  const p = (key, vars) => t(`admin.products.${key}`, vars);
  const confirm = useConfirm();
  const [searchParams, setSearchParams] = useSearchParams();
  const stock = searchParams.get("stock") || "all";
  const [status, setStatus] = useState("all");
  const [busyId, setBusyId] = useState(null);
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState("newest");
  const [search, setSearch] = useState("");
  const term = useDebounce(search.trim(), 350);
  const [editing, setEditing] = useState(null);

  useEffect(() => setPage(1), [term, stock, sortBy, status]);

  const { data, isLoading, isFetching, refetch } = useQuery("/admin/products/get", {
    params: { page, limit: 20, keyword: term || undefined, sortBy, stock: stock === "all" ? undefined : stock, status: status === "all" ? undefined : status },
    staleTime: 10_000,
  });
  const products = data?.data || [];

  const afterChange = () => {
    invalidateQueries("/shop/products");
    invalidateQueries("/admin/dashboard");
    refetch();
  };

  // Enable / disable: a disabled product stays in the admin but is hidden from the store.
  const setActive = async (product, isActive) => {
    const ok = await confirm({
      title: p(isActive ? "enableTitle" : "disableTitle", { title: product.title }),
      description: p(isActive ? "enableText" : "disableText"),
      confirmLabel: p(isActive ? "enable" : "disable"),
      tone: isActive ? "default" : "warning",
    });
    if (!ok) return;
    setBusyId(product._id);
    try {
      await api.patch(`/admin/products/status/${product._id}`, { isActive });
      toast({ title: isActive ? p("enabled") : p("disabled") });
      afterChange();
    } catch (error) {
      toast({ title: t("common.couldntUpdate"), description: getErrorMessage(error), variant: "destructive" });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <PageHeader
        title={t("admin.nav.products")}
        description={data?.pagination ? p("count", { count: data.pagination.total }) : p("subtitle")}
        actions={<Button onClick={() => setEditing({})}><Plus /> {p("new")}</Button>}
      />

      <div className="clay p-4 sm:p-5">
        <div className="mb-4 flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={p("searchPh")} className="ps-11" aria-label={p("searchPh")} />
          </div>
          <Select value={stock} onValueChange={(value) => setSearchParams(value === "all" ? {} : { stock: value }, { replace: true })}>
            <SelectTrigger className="md:w-44" aria-label={p("stockFilter")}><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{p("allStock")}</SelectItem>
              <SelectItem value="low">{p("low")}</SelectItem>
              <SelectItem value="out">{p("out")}</SelectItem>
            </SelectContent>
          </Select>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="md:w-44" aria-label={p("statusFilter")}><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{p("allStatus")}</SelectItem>
              <SelectItem value="active">{p("active")}</SelectItem>
              <SelectItem value="inactive">{p("inactive")}</SelectItem>
            </SelectContent>
          </Select>
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="md:w-52" aria-label={p("sortLabel")}><SelectValue /></SelectTrigger>
            <SelectContent>{SORT_OPTIONS.map((id) => <SelectItem key={id} value={id}>{t(`sort.${id}`)}</SelectItem>)}</SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <div className="space-y-2">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-16" />)}</div>
        ) : products.length === 0 ? (
          <EmptyState icon={Package} title={p("none")} action={<Button onClick={() => setEditing({})}><Plus /> {p("addFirst")}</Button>} />
        ) : (
          <div className={isFetching ? "opacity-60 transition-opacity" : "transition-opacity"}>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{p("product")}</TableHead>
                  <TableHead className="hidden md:table-cell">{p("category")}</TableHead>
                  <TableHead>{p("price")}</TableHead>
                  <TableHead>{p("stock")}</TableHead>
                  <TableHead className="hidden lg:table-cell">{p("sold")}</TableHead>
                  <TableHead>{p("status")}</TableHead>
                  <TableHead className="text-end">{p("actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map((product) => (
                  <TableRow key={product._id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <SmartImage src={product.image} alt="" width={96} className="h-12 w-12 shrink-0 rounded-xl" />
                        <span className="line-clamp-2 max-w-xs font-medium">{product.title}</span>
                      </div>
                    </TableCell>
                    <TableCell className="hidden text-muted-foreground md:table-cell">{product.category?.name || "—"}</TableCell>
                    <TableCell><Price price={product.price} salePrice={product.salePrice} size="sm" /></TableCell>
                    <TableCell><StockBadge stock={product.totalStock} /></TableCell>
                    <TableCell className="hidden tabular-nums lg:table-cell">{product.soldCount || 0}</TableCell>
                    <TableCell>
                      {product.isActive !== false ? (
                        <Badge variant="success"><Eye className="h-3 w-3" /> {p("active")}</Badge>
                      ) : (
                        <Badge variant="muted"><EyeOff className="h-3 w-3" /> {p("inactive")}</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-end">
                      <div className="flex justify-end gap-1">
                        <Button
                          size="icon-sm"
                          variant="ghost"
                          disabled={busyId === product._id}
                          aria-label={`${product.isActive !== false ? p("disable") : p("enable")} ${product.title}`}
                          title={product.isActive !== false ? p("disable") : p("enable")}
                          onClick={() => setActive(product, product.isActive === false)}
                        >
                          {product.isActive !== false ? <EyeOff /> : <Eye />}
                        </Button>
                        <Button size="icon-sm" variant="ghost" aria-label={`${t("common.edit")} ${product.title}`} onClick={() => setEditing(product)}><Pencil /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
        <Pagination className="mt-4" pagination={data?.pagination} onPageChange={setPage} />
      </div>

      {editing && (
        <ProductForm
          product={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            refetch();
          }}
        />
      )}
    </div>
  );
}

export default AdminProducts;
