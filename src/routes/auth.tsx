import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Mail, MessageSquareText, Phone, ShieldCheck, Smartphone, Sprout } from "lucide-react";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { toast } from "sonner";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";
import { POST_AUTH_KEY, safeRedirect, useApp } from "@/lib/app-context";
import { DEMO_OTP, isValidDemoOtp, isValidDemoPhone, normalizeDemoPhone } from "@/lib/demo-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in or Create Account – AgriCompare" },
      { name: "description", content: "Sign in to AgriCompare with the mobile OTP demo, email and password, Google or Lovable to save your cart and orders." },
      { property: "og:title", content: "Sign in to AgriCompare" },
      { property: "og:description", content: "Use the mobile OTP demo or your account to save AgriCompare carts, orders and details." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

type Mode = "signin" | "signup";
type Method = "mobile" | "email";

function GoogleLogo() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[18px]">
      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
      <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
    </svg>
  );
}

function AuthPage() {
  const { t, tb, user, authReady, startDemoSession } = useApp();
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("signin");
  const [method, setMethod] = useState<Method>("mobile");
  const [forgot, setForgot] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  function afterSignIn() {
    const target = safeRedirect(window.sessionStorage.getItem(POST_AUTH_KEY)) ?? "/";
    window.sessionStorage.removeItem(POST_AUTH_KEY);
    void navigate({ href: target, replace: true });
  }

  useEffect(() => {
    if (authReady && user) afterSignIn();
    // Only redirect when a session becomes available.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady, user]);

  function changeMode(next: Mode) {
    setMode(next);
    setError("");
    setNotice("");
    setOtp("");
    setOtpSent(false);
    setForgot(false);
  }

  function changeMethod(next: Method) {
    setMethod(next);
    setError("");
    setNotice("");
    setForgot(false);
  }

  function sendOtp(e?: FormEvent) {
    e?.preventDefault();
    setError("");
    setNotice("");
    const normalized = normalizeDemoPhone(phone);
    if (!isValidDemoPhone(normalized)) {
      setError(tb({ en: "Enter a valid 10-digit Indian mobile number.", te: "సరైన 10 అంకెల భారతీయ మొబైల్ నంబర్ ఇవ్వండి." }));
      return;
    }
    if (mode === "signup" && name.trim().length < 2) {
      setError(tb({ en: "Enter your name to create the demo account.", te: "డెమో ఖాతా సృష్టించడానికి మీ పేరు ఇవ్వండి." }));
      return;
    }
    setPhone(normalized);
    setOtp("");
    setOtpSent(true);
    setNotice(tb({ en: `Demo OTP created for +91 ${normalized}. No SMS was sent.`, te: `+91 ${normalized} కోసం డెమో OTP సృష్టించాం. SMS పంపలేదు.` }));
  }

  function verifyOtp(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (!isValidDemoOtp(otp)) {
      setError(tb({ en: "Incorrect OTP. Enter the six-digit demo code shown above.", te: "తప్పు OTP. పైన చూపిన ఆరు అంకెల డెమో కోడ్ ఇవ్వండి." }));
      return;
    }
    startDemoSession(name, phone);
    toast.success(tb({ en: "Mobile verified. Welcome to AgriCompare!", te: "మొబైల్ ధృవీకరించబడింది. అగ్రికంపేర్‌కు స్వాగతం!" }));
    afterSignIn();
  }

  async function submitEmail(e: FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");
    if (!email.includes("@")) {
      setError(tb({ en: "Enter a valid email address.", te: "సరైన ఈమెయిల్ చిరునామా ఇవ్వండి." }));
      return;
    }
    if (forgot) {
      setBusy("reset");
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
      setBusy("");
      if (resetError) setError(resetError.message);
      else setNotice(t("resetSent"));
      return;
    }
    if (mode === "signup" && name.trim().length < 2) {
      setError(tb({ en: "Enter your name to create an account.", te: "ఖాతా సృష్టించడానికి మీ పేరు ఇవ్వండి." }));
      return;
    }
    if (password.length < 8) {
      setError(t("passwordShort"));
      return;
    }
    setBusy("email");
    if (mode === "signup") {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: window.location.origin, data: { full_name: name.trim() } },
      });
      setBusy("");
      if (signUpError) {
        setError(signUpError.message);
      } else if (data.session) {
        afterSignIn();
      } else {
        setNotice(t("checkEmail"));
      }
      return;
    }
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    setBusy("");
    if (signInError) setError(t("authFailed"));
    else afterSignIn();
  }

  async function socialSignIn(provider: "google" | "lovable") {
    setError("");
    setBusy(provider);
    const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin });
    if (result.redirected) return;
    setBusy("");
    if (result.error) {
      setError(result.error.message);
      return;
    }
    afterSignIn();
  }

  return (
    <div className="mx-auto grid w-full max-w-5xl gap-8 px-4 py-8 md:py-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
      <section className="relative overflow-hidden rounded-3xl bg-field p-7 text-primary-foreground shadow-lift md:p-9">
        <div className="absolute -right-12 -top-12 size-44 rounded-full border-[28px] border-primary-foreground/10" />
        <span className="grid size-16 place-items-center rounded-2xl bg-gold text-accent-foreground shadow-gold"><Sprout className="size-9" /></span>
        <p className="mt-6 text-sm font-bold uppercase tracking-widest text-accent">{t("appName")}</p>
        <h1 className="mt-2 font-display text-4xl font-extrabold">{mode === "signup" ? t("signUp") : t("authTitle")}</h1>
        <p className="mt-3 text-lg text-primary-foreground/85">{t("authSub")}</p>
        <div className="mt-7 flex items-start gap-3 rounded-2xl bg-primary-foreground/10 p-4">
          <ShieldCheck className="mt-0.5 size-6 shrink-0 text-accent" />
          <p className="text-sm text-primary-foreground/90">{tb({ en: "Mobile OTP is a safe demo: use any valid Indian mobile format and the code 123456. It sends no SMS and keeps demo data in this browser.", te: "మొబైల్ OTP ఒక డెమో: సరైన భారతీయ మొబైల్ నంబర్, కోడ్ 123456 వాడండి. SMS పంపదు; డెమో డేటా ఈ బ్రౌజర్‌లోనే ఉంటుంది." })}</p>
        </div>
      </section>

      <section className="rounded-3xl border border-border bg-card p-5 shadow-card md:p-8" aria-label={t("authTitle")}>
        <div className="grid grid-cols-2 rounded-2xl bg-muted p-1.5">
          {(["signin", "signup"] as const).map((item) => (
            <button key={item} type="button" onClick={() => changeMode(item)} aria-pressed={mode === item} className={cn("h-11 rounded-xl text-sm font-bold transition-colors", mode === item ? "bg-card text-primary shadow-sm" : "text-muted-foreground")}>
              {item === "signin" ? t("signIn") : t("signUp")}
            </button>
          ))}
        </div>

        {!forgot && (
          <div className="mt-5 grid grid-cols-2 gap-2">
            <Button type="button" variant={method === "mobile" ? "soft" : "outline"} size="touch" onClick={() => changeMethod("mobile")} aria-pressed={method === "mobile"}><Smartphone /> {tb({ en: "Mobile OTP", te: "మొబైల్ OTP" })}</Button>
            <Button type="button" variant={method === "email" ? "soft" : "outline"} size="touch" onClick={() => changeMethod("email")} aria-pressed={method === "email"}><Mail /> {t("email")}</Button>
          </div>
        )}

        {forgot ? (
          <form className="mt-6 space-y-4" onSubmit={submitEmail}>
            <button type="button" onClick={() => { setForgot(false); setError(""); setNotice(""); }} className="inline-flex items-center gap-1 text-sm font-bold text-primary"><ArrowLeft className="size-4" /> {t("signIn")}</button>
            <h2 className="font-display text-2xl font-bold">{t("forgotPassword")}</h2>
            <div className="space-y-2"><Label htmlFor="reset-email">{t("email")}</Label><Input id="reset-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="h-12" placeholder="farmer@example.com" /></div>
            <Button type="submit" size="touch" className="w-full" disabled={Boolean(busy)}>{busy ? t("loading") : t("sendResetLink")}</Button>
          </form>
        ) : method === "mobile" ? (
          <form className="mt-6 space-y-4" onSubmit={otpSent ? verifyOtp : sendOtp}>
            {mode === "signup" && !otpSent && (
              <div className="space-y-2"><Label htmlFor="mobile-name">{t("yourName")}</Label><Input id="mobile-name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className="h-12" placeholder={tb({ en: "e.g. Ramesh Kumar", te: "ఉదా: రమేష్ కుమార్" })} /></div>
            )}
            {!otpSent ? (
              <div className="space-y-2">
                <Label htmlFor="auth-phone">{t("mobile")}</Label>
                <div className="flex h-12 items-center rounded-md border border-input bg-background focus-within:ring-1 focus-within:ring-ring">
                  <span className="border-r border-border px-3 font-semibold text-muted-foreground">+91</span>
                  <Input id="auth-phone" type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={14} value={phone} onChange={(e) => setPhone(e.target.value.replace(/[^\d ]/g, ""))} className="h-11 border-0 shadow-none focus-visible:ring-0" placeholder="98765 43210" />
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="rounded-2xl bg-accent-soft p-4 text-center">
                  <p className="text-sm font-semibold text-muted-foreground">{tb({ en: "Your demo OTP", te: "మీ డెమో OTP" })}</p>
                  <button type="button" onClick={() => setOtp(DEMO_OTP)} className="mt-1 font-display text-4xl font-extrabold tracking-[0.25em] text-primary" aria-label={tb({ en: "Fill demo OTP 123456", te: "డెమో OTP 123456 నింపండి" })}>{DEMO_OTP}</button>
                  <p className="mt-1 text-xs text-muted-foreground">{tb({ en: "Tap the code to fill it in", te: "కోడ్ నింపడానికి దానిపై నొక్కండి" })}</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="demo-otp">{tb({ en: "Enter 6-digit OTP", te: "6 అంకెల OTP ఇవ్వండి" })}</Label>
                  <InputOTP id="demo-otp" autoFocus maxLength={6} inputMode="numeric" value={otp} onChange={(value) => setOtp(value.replace(/\D/g, ""))} containerClassName="justify-center">
                    <InputOTPGroup>{[0, 1, 2, 3, 4, 5].map((index) => <InputOTPSlot key={index} index={index} className="size-11 text-lg font-bold" />)}</InputOTPGroup>
                  </InputOTP>
                </div>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <button type="button" className="font-semibold text-primary" onClick={() => { setOtpSent(false); setOtp(""); setNotice(""); }}>{tb({ en: "Change number", te: "నంబర్ మార్చండి" })}</button>
                  <button type="button" className="font-semibold text-primary" onClick={() => sendOtp()}>{tb({ en: "Resend demo OTP", te: "డెమో OTP మళ్ళీ పంపండి" })}</button>
                </div>
              </div>
            )}
            <Button type="submit" size="touch" className="w-full" disabled={otpSent && otp.length !== 6}>
              {otpSent ? <><ShieldCheck /> {tb({ en: "Verify OTP & continue", te: "OTP ధృవీకరించి కొనసాగండి" })}</> : <><MessageSquareText /> {tb({ en: "Get demo OTP", te: "డెమో OTP పొందండి" })}</>}
            </Button>
          </form>
        ) : (
          <form className="mt-6 space-y-4" onSubmit={submitEmail}>
            {mode === "signup" && <div className="space-y-2"><Label htmlFor="email-name">{t("yourName")}</Label><Input id="email-name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className="h-12" /></div>}
            <div className="space-y-2"><Label htmlFor="auth-email">{t("email")}</Label><Input id="auth-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="h-12" placeholder="farmer@example.com" /></div>
            <div className="space-y-2"><div className="flex items-center justify-between"><Label htmlFor="auth-password">{t("password")}</Label>{mode === "signin" && <button type="button" onClick={() => { setForgot(true); setError(""); setNotice(""); }} className="text-sm font-semibold text-primary">{t("forgotPassword")}</button>}</div><Input id="auth-password" type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} className="h-12" /></div>
            <Button type="submit" size="touch" className="w-full" disabled={Boolean(busy)}>{busy === "email" ? t("loading") : mode === "signup" ? t("signUp") : t("signIn")}</Button>
          </form>
        )}

        {error && <p role="alert" className="mt-4 rounded-xl bg-destructive-soft p-3 text-sm font-semibold text-destructive">{error}</p>}
        {notice && <p role="status" className="mt-4 rounded-xl bg-success-soft p-3 text-sm font-semibold text-success">{notice}</p>}

        {!forgot && (
          <>
            <div className="my-6 flex items-center gap-3 text-sm text-muted-foreground"><span className="h-px flex-1 bg-border" />{t("orWord")}<span className="h-px flex-1 bg-border" /></div>
            <div className="space-y-3">
              <Button type="button" variant="outline" size="touch" className="w-full border-[#747775] bg-white text-[#1F1F1F] hover:bg-white/90" onClick={() => socialSignIn("google")} disabled={Boolean(busy)}><GoogleLogo /> {t("continueGoogle")}</Button>
              <Button type="button" variant="outline" size="touch" className="w-full" onClick={() => socialSignIn("lovable")} disabled={Boolean(busy)}><LovableMark className="size-[18px]" /> {t("continueLovable")}</Button>
            </div>
          </>
        )}

        <button type="button" onClick={() => changeMode(mode === "signin" ? "signup" : "signin")} className="mt-6 w-full text-center text-sm font-semibold text-primary">{mode === "signin" ? t("noAccount") : t("haveAccount")}</button>
        <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground"><Phone className="size-3.5" /> {tb({ en: "For the demo: any valid mobile + OTP 123456", te: "డెమో కోసం: సరైన మొబైల్ + OTP 123456" })}</p>
      </section>
    </div>
  );
}
