import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { ChevronRight, MapPin, Package, Pencil, Plus, Trash2 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/use-toast";
import StatusBadge from "@/components/common/status-badge";
import EmptyState from "@/components/common/empty-state";
import Field from "@/components/common/field";
import OrderDetail from "@/components/shop/order-detail";
import { useSignOut } from "@/components/shop/header";
import { api, getErrorMessage } from "@/api/client";
import { useQuery } from "@/hooks/use-query";
import { formatDate, formatPrice, shortId } from "@/lib/format";
import { useT } from "@/i18n";
import { useConfirm } from "@/components/common/confirm-dialog";

function OrdersTab() {
  const { t } = useT();
  const { data, isLoading } = useQuery("/shop/order/list");
  const [openId, setOpenId] = useState(null);
  const { data: detail, isLoading: detailLoading } = useQuery(`/shop/order/details/${openId}`, { enabled: Boolean(openId) });
  const orders = data?.data || [];

  if (isLoading) return <div className="space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-24" />)}</div>;
  if (!orders.length) {
    return (
      <div className="clay">
        <EmptyState
          icon={Package}
          title={t("account.noOrders")}
          description={t("account.noOrdersText")}
          action={<Button asChild><Link to="/shop/listing">{t("cart.startShopping")}</Link></Button>}
        />
      </div>
    );
  }

  return (
    <>
      <ul className="space-y-3">
        {orders.map((order) => (
          <li key={order._id}>
            <button type="button" onClick={() => setOpenId(order._id)} className="clay-sm clay-interactive flex w-full items-center gap-4 p-4 text-start">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-tint-lilac">
                <Package className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{t("order.title", { id: "" })}<span className="ltr-nums">{shortId(order._id)}</span></p>
                <p className="text-sm text-muted-foreground">
                  {formatDate(order.orderDate)} · {t("order.itemsCount", { count: order.cartItems?.reduce((n, i) => n + i.quantity, 0) })}
                </p>
              </div>
              <div className="hidden flex-col items-end gap-1 sm:flex">
                <span className="font-bold tabular-nums">{formatPrice(order.totalAmount)}</span>
                <StatusBadge status={order.orderStatus} />
              </div>
              <ChevronRight className="rtl-flip h-5 w-5 text-muted-foreground" />
            </button>
          </li>
        ))}
      </ul>

      <Dialog open={Boolean(openId)} onOpenChange={(open) => !open && setOpenId(null)}>
        <DialogContent className="max-w-xl">
          <DialogHeader><DialogTitle className="sr-only">{t("order.details")}</DialogTitle></DialogHeader>
          {detailLoading || !detail ? <Skeleton className="h-80" /> : <OrderDetail order={detail.data} />}
        </DialogContent>
      </Dialog>
    </>
  );
}

const emptyAddress = { address: "", city: "", phone: "", pincode: "", notes: "" };

function AddressesTab() {
  const { toast } = useToast();
  const { t } = useT();
  const confirm = useConfirm();
  const { data, isLoading, refetch } = useQuery("/shop/address/get");
  const addresses = data?.data || [];
  const [editing, setEditing] = useState(null); // null | "new" | address
  const [form, setForm] = useState(emptyAddress);
  const [saving, setSaving] = useState(false);

  const open = (address) => {
    setEditing(address || "new");
    setForm(address ? { ...emptyAddress, ...address } : emptyAddress);
  };

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const body = { address: form.address, city: form.city, phone: form.phone, pincode: form.pincode, notes: form.notes };
      if (editing === "new") await api.post("/shop/address/add", body);
      else await api.put(`/shop/address/update/${editing._id}`, body);
      toast({ title: t("account.addressSaved") });
      setEditing(null);
      refetch();
    } catch (error) {
      toast({ title: t("common.couldntSave"), description: getErrorMessage(error), variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const remove = async (address) => {
    const ok = await confirm({ title: t("account.deleteConfirm"), confirmLabel: t("common.delete"), tone: "danger" });
    if (!ok) return;
    try {
      await api.delete(`/shop/address/delete/${address._id}`);
      refetch();
    } catch (error) {
      toast({ title: t("common.couldntDelete"), description: getErrorMessage(error), variant: "destructive" });
    }
  };

  const set = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {isLoading && [1, 2].map((i) => <Skeleton key={i} className="h-40" />)}
        {addresses.map((address) => (
          <div key={address._id} className="clay-sm flex flex-col gap-2 p-5">
            <div className="flex items-center gap-2 font-semibold"><MapPin className="h-4 w-4 text-primary" /> {address.city}</div>
            <p className="text-sm" dir="auto">{address.address}</p>
            <p className="ltr-nums text-sm text-muted-foreground">{address.phone}</p>
            {address.notes && <p className="text-xs text-muted-foreground" dir="auto">{address.notes}</p>}
            <div className="mt-auto flex gap-2 pt-2">
              <Button size="sm" variant="outline" onClick={() => open(address)}><Pencil /> {t("common.edit")}</Button>
              <Button size="sm" variant="ghost" className="text-destructive" onClick={() => remove(address)}><Trash2 /> {t("common.delete")}</Button>
            </div>
          </div>
        ))}
        {!isLoading && addresses.length < 3 && (
          <button type="button" onClick={() => open(null)} className="flex min-h-40 flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-primary/30 text-sm font-semibold text-primary transition hover:bg-primary/5">
            <Plus className="h-6 w-6" /> {t("account.addAddress")}
          </button>
        )}
      </div>
      <p className="mt-4 text-xs text-muted-foreground">{t("account.limit")}</p>

      <Dialog open={Boolean(editing)} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing === "new" ? t("account.newAddress") : t("account.editAddress")}</DialogTitle></DialogHeader>
          <form onSubmit={save} className="space-y-4">
            <Field id="addr-address" label={t("account.street")} required>
              <Input id="addr-address" required value={form.address} onChange={set("address")} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field id="addr-city" label={t("account.city")} required>
                <Input id="addr-city" required value={form.city} onChange={set("city")} />
              </Field>
              <Field id="addr-phone" label={t("account.phone")} required>
                <Input id="addr-phone" type="tel" required value={form.phone} onChange={set("phone")} dir="ltr" />
              </Field>
            </div>
            <Field id="addr-notes" label={t("account.notes")}>
              <Textarea id="addr-notes" value={form.notes} onChange={set("notes")} />
            </Field>
            <Button type="submit" className="w-full" loading={saving}>{t("account.saveAddress")}</Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

function ShoppingAccount() {
  const user = useSelector((state) => state.auth.user);
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get("tab") === "addresses" ? "addresses" : "orders";
  const signOut = useSignOut();
  const { t } = useT();

  return (
    <div className="container-page pt-8">
      <div className="clay relative mb-8 flex flex-wrap items-center gap-5 overflow-hidden p-6 sm:p-8">
        <div aria-hidden className="absolute -end-16 -top-16 h-52 w-52 rounded-full bg-tint-lilac blur-2xl" />
        <span className="relative grid h-16 w-16 place-items-center rounded-[1.4rem] bg-primary bg-brand-button font-heading text-2xl font-bold uppercase text-primary-foreground shadow-clay-primary">
          {user?.userName?.[0]}
        </span>
        <div className="relative flex-1">
          <h1 className="text-3xl font-semibold">{t("account.hi", { name: user?.userName })}</h1>
          <p className="text-sm text-muted-foreground">{user?.email}</p>
        </div>
        <Button variant="outline" className="relative" onClick={signOut}>{t("nav.signOut")}</Button>
      </div>

      <Tabs value={tab} onValueChange={(value) => setSearchParams(value === "orders" ? {} : { tab: value }, { replace: true })}>
        <TabsList>
          <TabsTrigger value="orders"><Package className="h-4 w-4" /> {t("account.orders")}</TabsTrigger>
          <TabsTrigger value="addresses"><MapPin className="h-4 w-4" /> {t("account.addresses")}</TabsTrigger>
        </TabsList>
        <TabsContent value="orders"><OrdersTab /></TabsContent>
        <TabsContent value="addresses"><AddressesTab /></TabsContent>
      </Tabs>
    </div>
  );
}

export default ShoppingAccount;
