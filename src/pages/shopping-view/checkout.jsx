import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ArrowLeft, Lock, ShoppingBag, Tag, Truck, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import BrandLogo from "@/components/shop/brand-logo";
import Field from "@/components/common/field";
import SmartImage from "@/components/common/smart-image";
import EmptyState from "@/components/common/empty-state";
import { api, getErrorMessage } from "@/api/client";
import { useQuery, invalidateQueries } from "@/hooks/use-query";
import { clearCart, fetchCart, selectCartItems, selectCartSubtotal } from "@/store/cart-slice";
import { EGYPT_GOVERNORATES, governorateLabel } from "@/lib/constants";
import { effectivePrice, formatPrice } from "@/lib/format";
import { useT } from "@/i18n";

const PHONE_RE = /^\+?[0-9\s-]{8,20}$/;

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  secondaryPhone: "",
  address: "",
  apartment: "",
  city: "",
  notes: "",
  marketingOptIn: false,
};

// Returns i18n keys; translated when rendered so switching language updates them.
function validate(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = "checkout.errors.name";
  if (!PHONE_RE.test(form.phone.trim())) errors.phone = "checkout.errors.phone";
  if (form.secondaryPhone && !PHONE_RE.test(form.secondaryPhone.trim())) errors.secondaryPhone = "checkout.errors.phone";
  if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) errors.email = "checkout.errors.email";
  if (!form.address.trim()) errors.address = "checkout.errors.address";
  if (!form.city) errors.city = "checkout.errors.city";
  return errors;
}

function SavedAddresses({ onPick }) {
  const { t, lang } = useT();
  const { data } = useQuery("/shop/address/get");
  const addresses = data?.data || [];
  if (!addresses.length) return null;
  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold">{t("checkout.savedAddress")}</p>
      <div className="flex flex-wrap gap-2">
        {addresses.map((address) => (
          <button
            key={address._id}
            type="button"
            onClick={() => onPick(address)}
            className="rounded-2xl bg-card px-4 py-2.5 text-start text-xs shadow-clay-sm transition hover:-translate-y-0.5"
          >
            <span className="block font-semibold">{governorateLabel(address.city, lang)}</span>
            <span className="block max-w-48 truncate text-muted-foreground">{address.address}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function ShoppingCheckout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { t, lang } = useT();
  const items = useSelector(selectCartItems);
  const subtotal = useSelector(selectCartSubtotal);
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const cartLoading = useSelector((state) => state.cart.isLoading);

  const [form, setForm] = useState(() => ({ ...emptyForm, name: user?.userName || "", email: user?.email || "" }));
  const [errors, setErrors] = useState({});
  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    dispatch(fetchCart());
  }, [dispatch]);

  // The cart changed after a coupon was applied: ask to re-apply so the preview stays honest.
  useEffect(() => {
    if (coupon && coupon.subtotal !== subtotal) {
      setCouponInput(coupon.code);
      setCoupon(null);
    }
  }, [subtotal, coupon]);

  const discount = coupon ? Math.min(coupon.discount, subtotal) : 0;
  const total = Math.max(subtotal - discount, 0);

  const set = (name) => (event) => {
    const value = event?.target ? event.target.value : event;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const applyCoupon = async (event) => {
    event.preventDefault();
    if (!couponInput.trim()) return;
    setCouponLoading(true);
    try {
      const { data } = await api.post("/shop/coupon/validate", { code: couponInput, subtotal });
      setCoupon({ ...data.data, subtotal });
      toast({ title: t("checkout.couponApplied"), description: t("checkout.youSave", { amount: formatPrice(data.data.discount) }) });
    } catch (error) {
      setCoupon(null);
      toast({ title: t("checkout.couponNotApplied"), description: getErrorMessage(error), variant: "destructive" });
    } finally {
      setCouponLoading(false);
    }
  };

  const placeOrder = async (event) => {
    event.preventDefault();
    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      document.getElementById(Object.keys(nextErrors)[0])?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post("/shop/order/create", {
        cartItems: items.map(({ productId, quantity }) => ({ productId, quantity })),
        addressInfo: { ...form, country: "Egypt" },
        couponCode: coupon?.code,
      });
      dispatch(clearCart());
      invalidateQueries("/shop/order");
      invalidateQueries("/shop/products");
      navigate(`/shop/order-success/${data.orderId}`, { replace: true, state: { total: data.data?.totalAmount } });
    } catch (error) {
      toast({ title: t("checkout.couldntPlace"), description: getErrorMessage(error), variant: "destructive" });
      dispatch(fetchCart());
    } finally {
      setSubmitting(false);
    }
  };

  if (!cartLoading && items.length === 0) {
    return (
      <div className="min-h-screen">
        <div className="container-page py-6"><BrandLogo /></div>
        <EmptyState
          icon={ShoppingBag}
          title={t("checkout.emptyTitle")}
          description={t("checkout.emptyText")}
          action={<Button asChild><Link to="/shop/listing">{t("checkout.browse")}</Link></Button>}
          className="min-h-[60vh]"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-16">
      <header className="container-page flex items-center justify-between py-6">
        <BrandLogo />
        <span className="flex items-center gap-2 text-sm text-muted-foreground"><Lock className="h-4 w-4" /> {t("checkout.secure")}</span>
      </header>

      <form onSubmit={placeOrder} noValidate className="container-page grid gap-8 lg:grid-cols-[1fr_420px]">
        <div className="space-y-6">
          <Link to="/shop/listing" className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-primary">
            <ArrowLeft className="rtl-flip h-4 w-4" /> {t("checkout.continueShopping")}
          </Link>

          <section className="clay space-y-5 p-6 sm:p-8">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h1 className="text-3xl font-semibold">{t("checkout.title")}</h1>
                <p className="mt-1 text-sm text-muted-foreground">{t("checkout.subtitle")}</p>
              </div>
              {!isAuthenticated && (
                <Link to="/auth/login" state={{ from: "/shop/checkout" }} className="shrink-0 text-sm font-semibold text-primary hover:underline">
                  {t("checkout.signIn")}
                </Link>
              )}
            </div>

            {isAuthenticated && (
              <SavedAddresses
                onPick={(address) =>
                  setForm((prev) => ({
                    ...prev,
                    address: address.address,
                    city: EGYPT_GOVERNORATES.some((g) => g.id === address.city) ? address.city : prev.city,
                    phone: address.phone || prev.phone,
                    notes: address.notes || prev.notes,
                  }))
                }
              />
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="name" label={t("checkout.fullName")} required error={errors.name && t(errors.name)} className="sm:col-span-2">
                <Input id="name" autoComplete="name" value={form.name} onChange={set("name")} aria-invalid={Boolean(errors.name)} />
              </Field>
              <Field id="phone" label={t("checkout.phone")} required error={errors.phone && t(errors.phone)}>
                <Input id="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="01xxxxxxxxx" dir="ltr" value={form.phone} onChange={set("phone")} aria-invalid={Boolean(errors.phone)} />
              </Field>
              <Field id="secondaryPhone" label={t("checkout.secondPhone")} hint={t("checkout.secondPhoneHint")} error={errors.secondaryPhone && t(errors.secondaryPhone)}>
                <Input id="secondaryPhone" type="tel" inputMode="tel" value={form.secondaryPhone} onChange={set("secondaryPhone")} dir="ltr" />
              </Field>
              <Field id="email" label={t("checkout.email")} hint={t("checkout.emailHint")} error={errors.email && t(errors.email)} className="sm:col-span-2">
                <Input id="email" type="email" autoComplete="email" value={form.email} onChange={set("email")} aria-invalid={Boolean(errors.email)} />
              </Field>
              <Field id="city" label={t("checkout.governorate")} required error={errors.city && t(errors.city)}>
                <Select value={form.city} onValueChange={set("city")}>
                  <SelectTrigger id="city" aria-invalid={Boolean(errors.city)}>
                    <SelectValue placeholder={t("checkout.chooseGov")} />
                  </SelectTrigger>
                  <SelectContent>
                    {EGYPT_GOVERNORATES.map((gov) => (
                      <SelectItem key={gov.id} value={gov.id}>{governorateLabel(gov.id, lang)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field id="apartment" label={t("checkout.apartment")}>
                <Input id="apartment" value={form.apartment} onChange={set("apartment")} placeholder={t("checkout.apartmentPh")} />
              </Field>
              <Field id="address" label={t("checkout.street")} required error={errors.address && t(errors.address)} className="sm:col-span-2">
                <Input id="address" autoComplete="street-address" value={form.address} onChange={set("address")} aria-invalid={Boolean(errors.address)} />
              </Field>
              <Field id="notes" label={t("checkout.notes")} className="sm:col-span-2">
                <Textarea id="notes" value={form.notes} onChange={set("notes")} placeholder={t("checkout.notesPh")} />
              </Field>
            </div>

            <div className="flex items-center gap-3">
              <Checkbox id="marketing" checked={form.marketingOptIn} onCheckedChange={(checked) => setForm((p) => ({ ...p, marketingOptIn: checked === true }))} />
              <Label htmlFor="marketing" className="cursor-pointer text-sm">{t("checkout.marketing")}</Label>
            </div>
          </section>
        </div>

        <aside className="lg:sticky lg:top-6 lg:self-start">
          <div className="clay space-y-5 p-6">
            <h2 className="text-2xl font-semibold">{t("checkout.summary")}</h2>

            <ul className="max-h-72 space-y-3 overflow-y-auto pe-1">
              {items.map((item) => (
                <li key={item.productId} className="flex items-center gap-3">
                  <div className="relative">
                    <SmartImage src={item.image} alt="" width={120} className="h-16 w-16 rounded-xl" />
                    <span className="absolute -end-2 -top-2 grid h-6 min-w-6 place-items-center rounded-full bg-primary bg-brand-button px-1 text-xs font-bold text-primary-foreground">{item.quantity}</span>
                  </div>
                  <p className="line-clamp-2 flex-1 text-sm font-medium">{item.title}</p>
                  <span className="text-sm font-semibold tabular-nums">{formatPrice(effectivePrice(item) * item.quantity)}</span>
                </li>
              ))}
            </ul>

            {coupon ? (
              <div className="flex items-center justify-between rounded-2xl bg-success/10 px-4 py-3 text-sm">
                <span className="flex items-center gap-2 font-semibold text-success"><Tag className="h-4 w-4" /> {coupon.code}</span>
                <button type="button" onClick={() => setCoupon(null)} aria-label={t("checkout.removeCoupon")} className="rounded-lg p-1 hover:bg-success/10">
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Input
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder={t("checkout.couponPh")}
                  aria-label={t("checkout.couponPh")}
                  onKeyDown={(e) => e.key === "Enter" && applyCoupon(e)}
                />
                <Button type="button" variant="secondary" loading={couponLoading} onClick={applyCoupon}>{t("common.apply")}</Button>
              </div>
            )}

            <dl className="space-y-2 border-t border-border/60 pt-4 text-sm">
              <div className="flex justify-between"><dt className="text-muted-foreground">{t("checkout.subtotal")}</dt><dd className="tabular-nums">{formatPrice(subtotal)}</dd></div>
              {discount > 0 && (
                <div className="flex justify-between text-success"><dt>{t("checkout.discount")}</dt><dd className="tabular-nums">−{formatPrice(discount)}</dd></div>
              )}
              <div className="flex justify-between"><dt className="text-muted-foreground">{t("checkout.shipping")}</dt><dd className="text-muted-foreground">{t("checkout.shippingByPhone")}</dd></div>
              <div className="flex items-baseline justify-between pt-2 text-lg font-bold">
                <dt>{t("checkout.total")}</dt>
                <dd className="text-2xl tabular-nums">{formatPrice(total)}</dd>
              </div>
            </dl>

            <Button type="submit" size="lg" className="w-full" loading={submitting}>
              {t("checkout.placeOrder")}
            </Button>
            <p className="flex items-center justify-center gap-2 text-center text-xs text-muted-foreground">
              <Truck className="h-4 w-4" /> {t("checkout.callToConfirm")}
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}

export default ShoppingCheckout;
