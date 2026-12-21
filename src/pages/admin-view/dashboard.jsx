import { useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, ArrowRight, Banknote, Eye, Package, Percent, RefreshCw, ShoppingCart, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import PageHeader from "@/components/admin/page-header";
import StatCard from "@/components/admin/stat-card";
import RangeTabs from "@/components/admin/range-tabs";
import { BarList, ChartCard, TrendChart } from "@/components/admin/charts";
import StatusBadge from "@/components/common/status-badge";
import SmartImage from "@/components/common/smart-image";
import EmptyState from "@/components/common/empty-state";
import { useQuery } from "@/hooks/use-query";
import { ORDER_STATUSES } from "@/lib/constants";
import { formatCompact, formatDate, formatNumber, formatPrice, shortId, timeAgo } from "@/lib/format";
import { useT } from "@/i18n";

const RANGE_IDS = ["7d", "30d", "90d", "12m"];

function AdminDashboard() {
  const { t } = useT();
  const d = (key, vars) => t(`admin.dashboard.${key}`, vars);
  const ranges = RANGE_IDS.map((id) => ({ id, label: t(`admin.ranges.${id}`) }));
  const [range, setRange] = useState("30d");
  const { data, isLoading, isFetching, error, refetch } = useQuery("/admin/dashboard/summary", { params: { range }, staleTime: 60_000 });
  const summary = data?.data;
  const kpis = summary?.kpis;

  const formatTrendDate = (value, long) =>
    summary?.bucket === "month"
      ? formatDate(`${value}-01`, { month: long ? "long" : "short", year: long ? "numeric" : "2-digit" })
      : formatDate(value, long ? { weekday: "short", day: "numeric", month: "short" } : { day: "numeric", month: "short" });

  if (error && !summary) {
    return <EmptyState icon={AlertTriangle} tone="red" title={d("loadError")} description={error} action={<Button onClick={refetch}>{t("common.tryAgain")}</Button>} />;
  }

  const trend = (summary?.trend || []).map((point) => ({ ...point, extra: d("ordersCount", { count: point.orders }) }));

  return (
    <div className="space-y-5">
      <PageHeader
        title={t("admin.nav.dashboard")}
        description={d("subtitle")}
        actions={
          <>
            <RangeTabs value={range} onChange={setRange} options={ranges} />
            <Button variant="outline" size="icon" onClick={refetch} aria-label={t("common.refresh")}>
              <RefreshCw className={isFetching ? "animate-spin" : ""} />
            </Button>
          </>
        }
      />

      {summary?.totals?.pendingOrders > 0 && (
        <Link to="/admin/orders?status=pending" className="clay-sm flex items-center gap-3 bg-warning/10 p-4 text-sm font-semibold">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-warning/20 text-warning"><ShoppingCart className="h-4 w-4" /></span>
          {d("waiting", { count: summary.totals.pendingOrders })}
          <ArrowRight className="ms-auto h-4 w-4 rtl-flip" />
        </Link>
      )}

      <div className={`grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6 transition-opacity ${isFetching && summary ? "opacity-60" : ""}`}>
        <StatCard isLoading={isLoading} label={d("revenue")} icon={Banknote} tint="bg-tint-pink" value={formatPrice(kpis?.revenue.value)} change={kpis?.revenue.change} />
        <StatCard isLoading={isLoading} label={d("orders")} icon={ShoppingCart} tint="bg-tint-lilac" value={formatNumber(kpis?.orders.value)} change={kpis?.orders.change} />
        <StatCard isLoading={isLoading} label={d("aov")} icon={Package} tint="bg-tint-peach" value={formatPrice(kpis?.averageOrderValue.value)} change={kpis?.averageOrderValue.change} />
        <StatCard isLoading={isLoading} label={d("newCustomers")} icon={UserPlus} tint="bg-tint-mint" value={formatNumber(kpis?.newCustomers.value)} change={kpis?.newCustomers.change} />
        <StatCard isLoading={isLoading} label={d("visitors")} icon={Eye} tint="bg-tint-sky" value={formatNumber(kpis?.visitors.value)} change={kpis?.visitors.change} hint={d("sessions")} />
        <StatCard isLoading={isLoading} label={d("conversion")} icon={Percent} tint="bg-tint-lilac" value={`${kpis?.conversionRate.value ?? 0}%`} change={kpis?.conversionRate.change} changeSuffix={t("adminx.pts")} />
      </div>

      <div className={`grid gap-5 xl:grid-cols-3 transition-opacity ${isFetching && summary ? "opacity-60" : ""}`}>
        <ChartCard title={d("revenueChart")} description={d("excludesCancelled")} className="xl:col-span-2">
          {isLoading ? (
            <Skeleton className="h-[290px]" />
          ) : (
            <TrendChart
              title={t("adminx.revenueOverTime")}
              data={trend}
              series={[{ key: "revenue", label: d("revenue"), color: "var(--series-1)", format: formatPrice, formatAxis: formatCompact }]}
              formatX={formatTrendDate}
            />
          )}
        </ChartCard>

        <ChartCard title={d("byStatus")} description={d("placedInPeriod")}>
          {isLoading ? (
            <Skeleton className="h-64" />
          ) : (
            <BarList
              items={ORDER_STATUSES.map((s) => ({
                key: s.id,
                label: <StatusBadge status={s.id} />,
                value: summary?.statusCounts?.[s.id] || 0,
              }))}
            />
          )}
        </ChartCard>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <ChartCard title={d("topProducts")} description={d("byRevenue")} action={<Link to="/admin/products" className="text-xs font-semibold text-primary">{d("allProducts")}</Link>}>
          {isLoading ? (
            <Skeleton className="h-64" />
          ) : (
            <BarList
              format={formatPrice}
              emptyText={d("noSales")}
              items={(summary?.topProducts || []).map((p) => ({
                key: p._id,
                label: p.title,
                sub: d("soldCount", { count: p.quantity }),
                value: p.revenue,
                icon: <SmartImage src={p.image} alt="" width={64} className="h-7 w-7 shrink-0 rounded-lg" />,
              }))}
            />
          )}
        </ChartCard>

        <ChartCard
          title={d("stockAlerts")}
          description={summary ? d("stockSummary", { out: summary.totals.outOfStock, low: summary.totals.lowStock }) : " "}
          action={<Link to="/admin/products?stock=low" className="text-xs font-semibold text-primary">{d("manage")}</Link>}
        >
          {isLoading ? (
            <Skeleton className="h-64" />
          ) : summary?.lowStockProducts?.length ? (
            <ul className="space-y-2.5">
              {summary.lowStockProducts.map((p) => (
                <li key={p._id} className="flex items-center gap-3 rounded-2xl bg-background/50 p-2 shadow-clay-inset">
                  <SmartImage src={p.image} alt="" width={80} className="h-10 w-10 shrink-0 rounded-xl" />
                  <span className="min-w-0 flex-1 truncate text-sm font-medium">{p.title}</span>
                  <span className={`flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${p.totalStock <= 0 ? "bg-destructive/15 text-destructive" : "bg-warning/15 text-warning"}`}>
                    <AlertTriangle className="h-3 w-3" aria-hidden />
                    {p.totalStock <= 0 ? t("product.soldOut") : d("left", { count: p.totalStock })}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-10 text-center text-sm text-muted-foreground">{d("wellStocked")} 🎉</p>
          )}
        </ChartCard>

        <ChartCard title={d("recentOrders")} action={<Link to="/admin/orders" className="text-xs font-semibold text-primary">{t("common.viewAll")}</Link>}>
          {isLoading ? (
            <Skeleton className="h-64" />
          ) : summary?.recentOrders?.length ? (
            <ul className="divide-y divide-border/50">
              {summary.recentOrders.map((order) => (
                <li key={order._id}>
                  <Link to={`/admin/orders?open=${order._id}`} className="flex items-center gap-3 py-2.5 hover:text-primary">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{order.addressInfo?.name || d("guest")}</p>
                      <p className="text-xs text-muted-foreground">{shortId(order._id)} · {timeAgo(order.orderDate)}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="text-sm font-bold tabular-nums">{formatPrice(order.totalAmount)}</span>
                      <StatusBadge status={order.orderStatus} />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-10 text-center text-sm text-muted-foreground">{d("noOrders")}</p>
          )}
        </ChartCard>
      </div>

      {summary && (
        <p className="px-1 text-xs text-muted-foreground">
          {d("footer", { customers: formatNumber(summary.totals.customers), products: formatNumber(summary.totals.products) })}
        </p>
      )}
    </div>
  );
}

export default AdminDashboard;
