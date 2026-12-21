import { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import PageHeader from "@/components/admin/page-header";
import EntityManager from "@/components/admin/entity-manager";
import { formatDate, formatPrice } from "@/lib/format";
import { useT } from "@/i18n";

function buildCouponConfig(t) {
  const c = (key) => t(`admin.coupons.${key}`);
  return {
    endpoint: "/admin/coupons",
    title: c("listTitle"),
    description: c("listText"),
    singular: t("adminx.coupon"),
    statusLabels: [c("active"), c("paused")],
    formDescription: c("formText"),
    fields: [
      { name: "code", label: c("code"), required: true, placeholder: "WELCOME10", transform: (v) => v.toUpperCase().replace(/\s/g, "") },
      { name: "type", label: c("type"), type: "select", required: true, defaultValue: "percent", options: [{ id: "percent", label: c("percent") }, { id: "fixed", label: c("fixed") }] },
      { name: "value", label: c("value"), type: "number", required: true },
      { name: "minOrderAmount", label: c("minOrder"), type: "number", defaultValue: 0 },
      { name: "maxUses", label: c("limit"), type: "number", hint: c("limitHint"), defaultValue: 0 },
      { name: "expiresAt", label: c("expires"), type: "date", hint: c("expiresHint") },
      { name: "description", label: c("note"), type: "textarea" },
      { name: "isActive", label: c("active"), type: "checkbox", defaultValue: true },
    ],
    columns: [
      { label: c("code"), render: (x) => <span dir="ltr" className="rounded-lg bg-tint-lilac px-2.5 py-1 font-mono text-sm font-bold">{x.code}</span> },
      { label: c("discount"), render: (x) => (x.type === "percent" ? <span className="ltr-nums">{x.value}%</span> : formatPrice(x.value)) },
      { label: c("minShort"), className: "hidden md:table-cell", render: (x) => (x.minOrderAmount ? formatPrice(x.minOrderAmount) : "—") },
      { label: c("used"), className: "hidden sm:table-cell tabular-nums", render: (x) => <span className="ltr-nums">{`${x.usedCount || 0}${x.maxUses ? ` / ${x.maxUses}` : ""}`}</span> },
      {
        label: c("expiresShort"),
        className: "hidden lg:table-cell",
        render: (x) =>
          x.expiresAt ? (new Date(x.expiresAt) < new Date() ? <Badge variant="destructive">{c("expired")}</Badge> : formatDate(x.expiresAt)) : c("never"),
      },
    ],
  };
}

function AdminCoupons() {
  const { t } = useT();
  const config = useMemo(() => buildCouponConfig(t), [t]);
  return (
    <div>
      <PageHeader title={t("admin.coupons.title")} description={t("admin.coupons.subtitle")} />
      <EntityManager config={config} />
    </div>
  );
}

export default AdminCoupons;
