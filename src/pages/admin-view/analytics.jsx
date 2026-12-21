import { useState } from "react";
import { AlertTriangle, Clock, Eye, FileText, LogOut, MonitorSmartphone, RefreshCw, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import PageHeader from "@/components/admin/page-header";
import StatCard from "@/components/admin/stat-card";
import RangeTabs from "@/components/admin/range-tabs";
import { BarList, ChartCard, TrendChart } from "@/components/admin/charts";
import EmptyState from "@/components/common/empty-state";
import { useQuery } from "@/hooks/use-query";
import { formatDate, formatDuration, formatNumber, timeAgo } from "@/lib/format";
import { useT } from "@/i18n";

const RANGE_IDS = ["today", "7d", "30d", "all"];

const flag = (code) =>
  code && code.length === 2 ? String.fromCodePoint(...[...code.toUpperCase()].map((c) => 127397 + c.charCodeAt(0))) : "🌍";

function AdminAnalytics() {
  const { t } = useT();
  const a = (key, vars) => t(`admin.analytics.${key}`, vars);
  const ranges = RANGE_IDS.map((id) => ({ id, label: t(`admin.ranges.${id}`) }));
  const [range, setRange] = useState("7d");
  const { data, isLoading, isFetching, error, refetch } = useQuery("/admin/analytics/summary", { params: { range }, staleTime: 30_000 });
  const s = data?.data;
  const totals = s?.totals;

  if (error && !s) {
    return <EmptyState icon={AlertTriangle} tone="red" title={a("loadError")} description={error} action={<Button onClick={refetch}>{t("common.tryAgain")}</Button>} />;
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title={t("admin.nav.analytics")}
        description={a("subtitle")}
        actions={
          <>
            <RangeTabs value={range} onChange={setRange} options={ranges} />
            <Button variant="outline" size="icon" onClick={refetch} aria-label={t("common.refresh")}><RefreshCw className={isFetching ? "animate-spin" : ""} /></Button>
          </>
        }
      />

      <div className="clay-sm flex items-center gap-3 p-4 text-sm">
        <span className="relative flex h-3 w-3">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60" />
          <span className="relative inline-flex h-3 w-3 rounded-full bg-success" />
        </span>
        <span className="font-semibold">{a("live", { count: s?.liveVisitors ?? "–" })}</span>
      </div>

      <div className={`grid gap-4 sm:grid-cols-2 xl:grid-cols-5 transition-opacity ${isFetching && s ? "opacity-60" : ""}`}>
        <StatCard isLoading={isLoading} label={a("visitors")} icon={Users} tint="bg-tint-pink" value={formatNumber(totals?.visitors)} hint={a("uniqueDevices")} />
        <StatCard isLoading={isLoading} label={a("sessions")} icon={MonitorSmartphone} tint="bg-tint-lilac" value={formatNumber(totals?.sessions)} hint={totals ? a("signedIn", { count: formatNumber(totals.loggedInSessions) }) : ""} />
        <StatCard isLoading={isLoading} label={a("pageViews")} icon={Eye} tint="bg-tint-sky" value={formatNumber(totals?.pageViews)} hint={totals?.sessions ? a("perSession", { n: (totals.pageViews / totals.sessions).toFixed(1) }) : ""} />
        <StatCard isLoading={isLoading} label={a("avgSession")} icon={Clock} tint="bg-tint-mint" value={formatDuration(totals?.avgSessionDurationMs)} />
        <StatCard isLoading={isLoading} label={a("bounce")} icon={LogOut} tint="bg-tint-peach" value={`${totals?.bounceRate ?? 0}%`} hint={a("bounceHint")} />
      </div>

      <ChartCard title={a("traffic")} description={a("trafficText")}>
        {isLoading ? (
          <Skeleton className="h-[290px]" />
        ) : (s?.dailyTrend?.length || 0) < 2 ? (
          <p className="py-16 text-center text-sm text-muted-foreground">{a("longerRange")}</p>
        ) : (
          <TrendChart
            title={a("trafficText")}
            data={s.dailyTrend}
            series={[
              { key: "sessions", label: a("sessions"), color: "var(--series-1)", format: formatNumber },
              { key: "visitors", label: a("visitors"), color: "var(--series-2)", format: formatNumber },
            ]}
            formatX={(d, long) => formatDate(d, long ? { weekday: "short", day: "numeric", month: "short" } : { day: "numeric", month: "short" })}
          />
        )}
      </ChartCard>

      <div className="grid gap-5 lg:grid-cols-3">
        <ChartCard title={a("devices")}>
          {isLoading ? <Skeleton className="h-40" /> : <BarList items={(s?.devices || []).map((d) => ({ label: d.name, value: d.count }))} format={formatNumber} />}
        </ChartCard>
        <ChartCard title={a("browsers")}>
          {isLoading ? <Skeleton className="h-40" /> : <BarList items={(s?.browsers || []).slice(0, 6).map((d) => ({ label: d.name, value: d.count }))} format={formatNumber} />}
        </ChartCard>
        <ChartCard title={a("sources")}>
          {isLoading ? <Skeleton className="h-40" /> : <BarList items={(s?.referrers || []).map((d) => ({ label: d.name, value: d.count }))} format={formatNumber} />}
        </ChartCard>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <ChartCard title={a("topPages")}>
          {isLoading ? (
            <Skeleton className="h-64" />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{a("page")}</TableHead>
                  <TableHead className="text-end">{a("views")}</TableHead>
                  <TableHead className="hidden text-end sm:table-cell">{a("visitors")}</TableHead>
                  <TableHead className="hidden text-end md:table-cell">{a("avgTime")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(s?.topPages || []).map((p) => (
                  <TableRow key={p.path}>
                    <TableCell className="max-w-[14rem] truncate font-medium" dir="ltr"><FileText className="me-2 inline h-3.5 w-3.5 text-muted-foreground" />{p.path}</TableCell>
                    <TableCell className="text-end tabular-nums">{formatNumber(p.views)}</TableCell>
                    <TableCell className="hidden text-end tabular-nums sm:table-cell">{formatNumber(p.uniqueVisitors)}</TableCell>
                    <TableCell className="hidden text-end md:table-cell">{formatDuration(p.avgDurationMs)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </ChartCard>

        <ChartCard title={a("locations")}>
          {isLoading ? (
            <Skeleton className="h-64" />
          ) : (
            <BarList
              format={formatNumber}
              items={(s?.locations || []).slice(0, 10).map((l) => ({
                key: `${l.country}-${l.city}`,
                label: `${flag(l.countryCode)} ${l.city !== "Unknown" ? `${l.city}, ` : ""}${l.country}`,
                sub: a("visitorsCount", { count: l.visitors }),
                value: l.sessions,
              }))}
            />
          )}
        </ChartCard>
      </div>

      <ChartCard title={a("liveFeed")} description={a("liveFeedText")}>
        {isLoading ? (
          <Skeleton className="h-64" />
        ) : (
          <ul className="divide-y divide-border/50">
            {(s?.recentVisits || []).slice(0, 15).map((v, i) => (
              <li key={`${v.visitorId}-${v.startedAt}-${i}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2.5 text-sm">
                <span className="w-20 shrink-0 text-xs text-muted-foreground">{timeAgo(v.startedAt)}</span>
                <span className="min-w-0 flex-1 truncate font-medium" dir="ltr">{v.path}</span>
                <span className="text-xs text-muted-foreground">{flag()} {[v.city, v.country].filter(Boolean).join(", ") || a("unknown")}</span>
                <span className="rounded-full bg-muted px-2 py-0.5 text-xs">{v.device || "—"}</span>
                <span className="rounded-full bg-muted px-2 py-0.5 text-xs">{v.isGuest ? a("guest") : a("member")}</span>
              </li>
            ))}
          </ul>
        )}
      </ChartCard>
    </div>
  );
}

export default AdminAnalytics;
