import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import Field from "@/components/common/field";
import { loginUser, registerUser } from "@/store/auth-slice";
import { useT } from "@/i18n";

function AuthRegister() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const { t } = useT();
  const [form, setForm] = useState({ userName: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    if (form.password.length < 8) return setError(t("auth.passwordShort"));
    setLoading(true);
    try {
      await dispatch(registerUser(form)).unwrap();
      // Sign straight in — one less step for new customers.
      await dispatch(loginUser({ email: form.email, password: form.password })).unwrap();
      toast({ title: t("auth.welcome") });
      navigate(location.state?.from || "/shop/home", { replace: true });
    } catch (message) {
      setError(String(message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="clay space-y-6 p-8">
      <div className="space-y-1">
        <h1 className="text-3xl font-semibold">{t("auth.createTitle")}</h1>
        <p className="text-sm text-muted-foreground">
          {t("auth.already")}{" "}
          <Link to="/auth/login" state={location.state} className="font-semibold text-primary hover:underline">{t("auth.signIn")}</Link>
        </p>
      </div>
      <form onSubmit={submit} className="space-y-4">
        <Field id="userName" label={t("auth.name")} hint={t("auth.nameHint")}>
          <Input id="userName" autoComplete="nickname" required minLength={3} value={form.userName} onChange={set("userName")} />
        </Field>
        <Field id="email" label={t("auth.email")}>
          <Input id="email" type="email" autoComplete="email" required value={form.email} onChange={set("email")} />
        </Field>
        <Field id="password" label={t("auth.password")} hint={t("auth.passwordHint")}>
          <Input id="password" type="password" autoComplete="new-password" required minLength={8} value={form.password} onChange={set("password")} />
        </Field>
        {error && <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">{error}</p>}
        <Button type="submit" size="lg" className="w-full" loading={loading}>{t("auth.create")}</Button>
      </form>
    </div>
  );
}

export default AuthRegister;
