import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Download, Search, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/components/ui/use-toast";
import PageHeader from "@/components/admin/page-header";
import StatusBadge from "@/components/common/status-badge";
import Pagination from "@/components/common/pagination";
import EmptyState from "@/components/common/empty-state";
import OrderDetail from "@/components/shop/order-detail";
import { api, getErrorMessage } from "@/api/client";
import { useQuery, invalidateQueries } from "@/hooks/use-query";
import { useDebounce } from "@/hooks/use-debounce";
import { ORDER_STATUSES } from "@/lib/constants";
import { formatDateTime, formatPrice, shortId } from "@/lib/format";
import { useSlidingIndicator, indicatorClass } from "@/hooks/use-sliding-indicator";
import { useT } from "@/i18n";
import { governorateLabel } from "@/lib/constants";
import { cn } from "@/lib/utils";

function OrderDrawer({ orderId, onClose, onUpdated }) {
  const { toast } = useToast();
  const { t, isRTL } = useT();
  const { data, isLoading, refetch } = useQuery(`/admin/orders/details/${orderId}`, { enabled: Boolean(orderId), staleTime: 0 });
  const order = data?.data;
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (order) setStatus(ORDER_STATUSES.find((s) => s.id.toLowerCase() === String(order.orderStatus).toLowerCase())?.id || "");
  }, [order]);

  const save = async () => {
    setSaving(true);
    try {
      await api.put(`/admin/orders/update/${orderId}`, { orderStatus: status });
      toast({ title: t("admin.orders.updated") });
      invalidateQueries("/admin/");
      refetch();
      onUpdated();
    } catch (error) {
      toast({ title: t("common.couldntUpdate"), description: getErrorMessage(error), variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Sheet open={Boolean(orderId)} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side={isRTL ? "left" : "right"} className="overflow-y-auto sm:max-w-lg">
        <SheetHeader><SheetTitle className="sr-only">{t("order.details")}</SheetTitle></SheetHeader>
        {isLoading || !order ? (
          <Skeleton className="h-96" />
        ) : (
          <OrderDetail order={order}>
            <div className="clay-sm space-y-3 p-4">
              <p className="text-sm font-semibold">{t("admin.orders.updateStatus")}</p>
              <div className="flex gap-2">
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger><SelectValue placeholder={t("admin.orders.chooseStatus")} /></SelectTrigger>
                  <SelectContent>
                    {ORDER_STATUSES.map((s) => <SelectItem key={s.id} value={s.id}>{t(`status.${s.id}`)}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Button onClick={save} loading={saving} disabled={!status}>{t("common.save")}</Button>
              </div>
              <p className="text-xs text-muted-foreground">{t("admin.orders.stockNote")}</p>
            </div>
            {order.addressInfo?.phone && (
              <div className="grid grid-cols-2 gap-2">
                <Button asChild variant="outline"><a href={`tel:${order.addressInfo.phone}`}>{t("admin.orders.call")}</a></Button>
                <Button asChild variant="outline">
                  <a href={`https://wa.me/${order.addressInfo.phone.replace(/\D/g, "").replace(/^0/, "20")}`} target="_blank" rel="noreferrer">{t("admin.orders.whatsapp")}</a>
                </Button>
              </div>
            )}
          </OrderDetail>
        )}
      </SheetContent>
    </Sheet>
  );
}

function AdminOrders() {
  const { toast } = useToast();
  const { t, lang } = useT();
  const o = (key) => t(`admin.orders.${key}`);
  const [searchParams, setSearchParams] = useSearchParams();
  const status = searchParams.get("status") || "";
  const openId = searchParams.get("open");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const term = useDebounce(search.trim(), 350);
  const [exporting, setExporting] = useState(false);

  useEffect(() => setPage(1), [status, term]);

  const params = { page, limit: 20, status: status || undefined, search: term || undefined };
  const { data, isLoading, isFetching, refetch } = useQuery("/admin/orders/get", { params, staleTime: 10_000 });
  const orders = data?.data || [];
  const counts = data?.statusCounts || {};
  const all = Object.values(counts).reduce((a, b) => a + b, 0);

  const setParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next, { replace: true });
  };

  const exportCsv = async () => {
    setExporting(true);
    try {
      const response = await api.get("/admin/orders/export", { params: { status: status || undefined, search: term || undefined }, responseType: "blob", timeout: 120000 });
      const url = URL.createObjectURL(response.data);
      const link = document.createElement("a");
      link.href = url;
      link.download = `orders-${new Date().toISOString().slice(0, 10)}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      toast({ title: o("exportFailed"), description: getErrorMessage(error), variant: "destructive" });
    } finally {
      setExporting(false);
    }
  };

  const tabs = [{ id: "", label: o("all"), count: all }, ...ORDER_STATUSES.map((s) => ({ ...s, label: t(`status.${s.id}`), count: counts[s.id] || 0 }))];
  const { containerRef: tabsRef, style: pillStyle } = useSlidingIndicator([status, lang, all]);

  return (
    <div>
      <PageHeader
        title={t("admin.nav.orders")}
        description={o("subtitle")}
        actions={<Button variant="outline" onClick={exportCsv} loading={exporting}><Download /> {o("export")}</Button>}
      />

      <div className="clay p-4 sm:p-5">
        <div className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div ref={tabsRef} className="no-scrollbar relative flex gap-1 overflow-x-auto rounded-2xl bg-input p-1.5 shadow-clay-inset" role="tablist">
            <span aria-hidden className={cn(indicatorClass, "rounded-xl bg-card shadow-clay-sm")} style={pillStyle} />
            {tabs.map((tab) => (
              <button
                key={tab.id || "all"}
                type="button"
                role="tab"
                aria-selected={status === tab.id}
                onClick={() => setParam("status", tab.id)}
                className={cn(
                  "relative z-10 flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors duration-300",
                  status === tab.id ? "text-primary" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {tab.label}
                <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] tabular-nums">{tab.count}</span>
              </button>
            ))}
          </div>
          <div className="relative xl:w-80">
            <Search className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={o("searchPh")} className="ps-11" aria-label={t("common.search")} />
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-2">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-14" />)}</div>
        ) : orders.length === 0 ? (
          <EmptyState icon={ShoppingCart} title={o("none")} description={term || status ? o("noneFiltered") : o("noneYet")} />
        ) : (
          <div className={isFetching ? "opacity-60 transition-opacity" : "transition-opacity"}>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{o("order")}</TableHead>
                  <TableHead>{o("customer")}</TableHead>
                  <TableHead className="hidden md:table-cell">{o("date")}</TableHead>
                  <TableHead className="hidden sm:table-cell">{o("items")}</TableHead>
                  <TableHead>{o("status")}</TableHead>
                  <TableHead className="text-end">{o("total")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order) => (
                  <TableRow key={order._id} className="cursor-pointer" onClick={() => setParam("open", order._id)}>
                    <TableCell className="font-semibold">
                      <button type="button" className="hover:text-primary" onClick={(e) => { e.stopPropagation(); setParam("open", order._id); }}>
                        {shortId(order._id)}
                      </button>
                    </TableCell>
                    <TableCell>
                      <p className="font-medium">{order.addressInfo?.name || "—"}</p>
                      <p className="text-xs text-muted-foreground"><span className="ltr-nums">{order.addressInfo?.phone}</span> · {governorateLabel(order.addressInfo?.city, lang)}</p>
                    </TableCell>
                    <TableCell className="hidden text-muted-foreground md:table-cell">{formatDateTime(order.orderDate)}</TableCell>
                    <TableCell className="hidden tabular-nums sm:table-cell">{order.cartItems?.reduce((n, i) => n + (i.quantity || 0), 0)}</TableCell>
                    <TableCell><StatusBadge status={order.orderStatus} /></TableCell>
                    <TableCell className="text-end font-bold tabular-nums">{formatPrice(order.totalAmount)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}

        <Pagination className="mt-4" pagination={data?.pagination} onPageChange={setPage} />
      </div>

      <OrderDrawer orderId={openId} onClose={() => setParam("open", "")} onUpdated={refetch} />
    </div>
  );
}

export default AdminOrders;
