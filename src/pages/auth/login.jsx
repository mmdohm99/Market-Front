import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import Field from "@/components/common/field";
import { loginUser } from "@/store/auth-slice";
import { useT } from "@/i18n";

function AuthLogin() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const { t } = useT();
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await dispatch(loginUser(form)).unwrap();
      toast({ title: t("auth.welcomeBackToast") });
      const fallback = result.user?.role === "admin" ? "/admin/dashboard" : "/shop/home";
      navigate(location.state?.from || fallback, { replace: true });
    } catch (message) {
      setError(String(message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="clay space-y-6 p-8">
      <div className="space-y-1">
        <h1 className="text-3xl font-semibold">{t("auth.welcomeBack")}</h1>
        <p className="text-sm text-muted-foreground">
          {t("auth.newHere")}{" "}
          <Link to="/auth/register" state={location.state} className="font-semibold text-primary hover:underline">{t("auth.createAccount")}</Link>
        </p>
      </div>

      <form onSubmit={submit} className="space-y-4">
        <Field id="email" label={t("auth.email")}>
          <Input id="email" type="email" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </Field>
        <Field id="password" label={t("auth.password")}>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="pe-12"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? t("auth.hidePassword") : t("auth.showPassword")}
              className="absolute end-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-xl text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </Field>
        {error && <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">{error}</p>}
        <Button type="submit" size="lg" className="w-full" loading={loading}>{t("auth.signIn")}</Button>
      </form>

      <Link to="/shop/home" className="block text-center text-sm text-muted-foreground hover:text-primary">{t("auth.guest")}</Link>
    </div>
  );
}

export default AuthLogin;
