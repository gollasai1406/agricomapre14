import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { KeyRound } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useApp } from "@/lib/app-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Reset Password – AgriCompare" },
      { name: "description", content: "Choose a new password for your AgriCompare account using your email recovery link." },
      { property: "og:title", content: "Reset Password – AgriCompare" },
      { property: "og:description", content: "Securely choose a new AgriCompare account password." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const { t, tb } = useApp();
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [recovery, setRecovery] = useState(false);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    setRecovery(params.get("type") === "recovery");
    setReady(true);
  }, []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (password.length < 8) {
      setError(t("passwordShort"));
      return;
    }
    setBusy(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    toast.success(t("passwordSaved"));
    await navigate({ to: "/", replace: true });
  }

  return (
    <div className="mx-auto max-w-md px-4 py-10 md:py-16">
      <div className="rounded-3xl border border-border bg-card p-6 shadow-card md:p-8">
        <span className="grid size-14 place-items-center rounded-2xl bg-primary-soft text-primary"><KeyRound className="size-7" /></span>
        <h1 className="mt-5 font-display text-3xl font-extrabold text-primary">{t("savePassword")}</h1>
        {!ready ? (
          <p className="mt-5 text-muted-foreground">{t("loading")}</p>
        ) : !recovery ? (
          <div className="mt-5">
            <p className="text-muted-foreground">{tb({ en: "Open this page from the password reset link in your email.", te: "మీ ఈమెయిల్‌లోని పాస్‌వర్డ్ రీసెట్ లింక్ నుంచి ఈ పేజీని తెరవండి." })}</p>
            <Button asChild className="mt-5" size="touch"><Link to="/auth">{t("signIn")}</Link></Button>
          </div>
        ) : (
          <form className="mt-6 space-y-4" onSubmit={submit}>
            <div className="space-y-2">
              <Label htmlFor="new-password">{t("newPassword")}</Label>
              <Input id="new-password" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} className="h-12" />
            </div>
            {error && <p role="alert" className="rounded-xl bg-destructive-soft p-3 text-sm font-semibold text-destructive">{error}</p>}
            <Button type="submit" size="touch" className="w-full" disabled={busy}>{busy ? t("loading") : t("savePassword")}</Button>
          </form>
        )}
      </div>
    </div>
  );
}
