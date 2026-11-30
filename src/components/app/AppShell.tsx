import { Link, useRouterState } from "@tanstack/react-router";
import { Sparkles, Sprout, UserRound, Volume2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { cartLineCount, useApp } from "@/lib/app-context";
import { speak } from "@/lib/voice";
import { navItems, sellerNavItems } from "./nav";
import { RoleToggle } from "./RoleToggle";
import heroFields from "@/assets/hero-fields.jpg";

export function LangToggle({ className }: { className?: string }) {
  const { lang, setLang } = useApp();
  return (
    <div className={cn("inline-flex h-11 items-center rounded-full bg-primary-deep/90 p-1 text-sm font-bold text-primary-foreground", className)} role="group" aria-label="Language">
      {(["te", "en"] as const).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          className={cn(
            "h-9 rounded-full px-2.5 transition-colors sm:px-3.5",
            lang === l ? "bg-accent text-accent-foreground shadow-sm" : "text-primary-foreground/85 hover:text-primary-foreground",
          )}
        >
          {l === "te" ? "తెలుగు" : "EN"}
        </button>
      ))}
    </div>
  );
}

function useActive() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (to: string) => {
    if (to === "/") return pathname === "/";
    if (to === "/compare") return pathname.startsWith("/compare") || pathname.startsWith("/product");
    if (to === "/track") return pathname.startsWith("/track") || pathname.startsWith("/order");
    return pathname.startsWith(to);
  };
}

export function TopBar() {
  const { t, cart, user, role } = useApp();
  const isActive = useActive();
  const count = cartLineCount(cart);
  const items = role === "seller" ? sellerNavItems : navItems;
  return (
    <header className="sticky top-0 z-40 bg-primary text-primary-foreground shadow-lift">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-1.5 px-3 sm:px-4">
        <Link to="/" className="flex min-w-0 items-center gap-2 md:shrink-0">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gold text-accent-foreground shadow-gold">
            <Sprout className="size-6" />
          </span>
          <span className="min-w-0 leading-none">
            <span className="block truncate font-display text-base font-extrabold sm:text-lg xl:text-xl">{t("appName")}</span>
            <span className="hidden truncate text-xs opacity-80 sm:block xl:hidden">{t("tagline")}</span>
          </span>
        </Link>
        <nav className="ml-auto hidden items-center gap-0.5 xl:flex" aria-label="Main">
          {items.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "relative flex h-10 items-center gap-1.5 whitespace-nowrap rounded-xl px-2 text-[13px] font-semibold transition-colors xl:px-2.5 xl:text-sm",
                  active ? "bg-primary-foreground text-primary" : "hover:bg-primary-foreground/10",
                )}
              >
                <Icon className="size-4 shrink-0 xl:size-5" />
                {t(item.label)}
                {item.to === "/cart" && count > 0 && (
                  <span className="grid min-w-5 place-items-center rounded-full bg-accent px-1 text-xs font-bold text-accent-foreground">{count}</span>
                )}
              </Link>
            );
          })}
        </nav>
        <RoleToggle className="ml-auto hidden shrink-0 md:inline-flex xl:ml-1" />
        <Link
          to="/advisor"
          aria-label={t("navAdvisor")}
          title={t("navAdvisor")}
          className={cn(
            "ml-auto flex h-10 shrink-0 items-center gap-1 whitespace-nowrap rounded-xl bg-gold px-2.5 text-sm font-bold text-accent-foreground shadow-gold sm:h-11 sm:gap-1.5 sm:px-3 md:ml-0",
            isActive("/advisor") && "ring-2 ring-primary-foreground",
          )}
        >
          <Sparkles className="size-5" />
          <span className="hidden sm:inline xl:hidden">{t("navAdvisor")}</span>
          <span className="sm:hidden xl:inline">AI</span>
        </Link>
        <Link
          to={user ? "/account" : "/auth"}
          aria-label={user ? t("myAccount") : t("signIn")}
          title={user ? t("myAccount") : t("signIn")}
          className={cn(
            "flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-2 text-sm font-semibold transition-colors sm:h-11 sm:px-2.5",
            isActive(user ? "/account" : "/auth") ? "bg-primary-foreground text-primary" : "hover:bg-primary-foreground/10",
          )}
        >
          <UserRound className="size-5" />
          <span className="sr-only">{user ? t("myAccount") : t("signIn")}</span>
        </Link>
        <LangToggle />
      </div>
      <div className="border-t border-primary-foreground/15 px-4 py-1.5 md:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2">
          <span className="text-xs font-semibold opacity-90">{t("youAreMode")}</span>
          <RoleToggle />
        </div>
      </div>
    </header>
  );
}

export function BottomNav() {
  const { t, cart, role } = useApp();
  const isActive = useActive();
  const count = cartLineCount(cart);
  const items = role === "seller" ? sellerNavItems : navItems;
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] shadow-lift xl:hidden"
      aria-label="Main"
    >
      <div className="mx-auto grid max-w-xl grid-cols-5">
        {items.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.to);
          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "relative flex min-h-[68px] flex-col items-center justify-center gap-1 px-1 text-center text-[11px] font-semibold leading-tight",
                active ? "text-primary" : "text-muted-foreground",
              )}
            >
              <span className={cn("grid h-8 w-14 place-items-center rounded-full transition-colors", active && "bg-primary-soft")}>
                <Icon className="size-6" />
              </span>
              <span className="line-clamp-1">{t(item.label)}</span>
              {item.to === "/cart" && count > 0 && (
                <span className="absolute right-[18%] top-1.5 grid min-w-5 place-items-center rounded-full bg-accent px-1 text-xs font-bold text-accent-foreground">
                  {count}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function LanguageModal() {
  const { hydrated, langChosen, setLang, t } = useApp();
  if (!hydrated || langChosen) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-labelledby="lang-title">
      <img src={heroFields} alt="" className="absolute inset-0 size-full object-cover" width={1600} height={800} />
      <div className="absolute inset-0 bg-hero-overlay" />
      <div className="relative m-4 w-full max-w-md rounded-3xl bg-card p-6 text-card-foreground shadow-lift animate-in fade-in slide-in-from-bottom-6 duration-500">
        <div className="mx-auto mb-4 grid size-16 place-items-center rounded-2xl bg-gold text-accent-foreground shadow-gold">
          <Sprout className="size-9" />
        </div>
        <h2 id="lang-title" className="text-center font-display text-3xl font-extrabold text-primary">
          AgriCompare
        </h2>
        <p className="mt-2 text-center text-lg font-semibold">మీ భాషను ఎంచుకోండి</p>
        <p className="text-center text-muted-foreground">Choose your language</p>
        <div className="mt-6 space-y-3">
          <div className="flex items-stretch gap-2">
            <button
              type="button"
              onClick={() => setLang("te")}
              className="flex h-20 flex-1 items-center justify-center rounded-2xl bg-primary font-display text-3xl font-extrabold text-primary-foreground shadow-lift transition-transform active:scale-[0.98]"
            >
              తెలుగు
            </button>
            <button
              type="button"
              onClick={() => speak("దయచేసి మీ భాషను ఎంచుకోండి. తెలుగు కోసం ఈ బటన్ నొక్కండి.", "te")}
              aria-label="తెలుగులో వినండి"
              className="grid w-20 place-items-center rounded-2xl bg-accent text-accent-foreground shadow-gold active:scale-95"
            >
              <Volume2 className="size-8" />
            </button>
          </div>
          <div className="flex items-stretch gap-2">
            <button
              type="button"
              onClick={() => setLang("en")}
              className="flex h-20 flex-1 items-center justify-center rounded-2xl border-2 border-primary bg-card font-display text-3xl font-extrabold text-primary transition-transform active:scale-[0.98]"
            >
              English
            </button>
            <button
              type="button"
              onClick={() => speak("Please choose your language. Tap English to continue in English.", "en")}
              aria-label="Listen in English"
              className="grid w-20 place-items-center rounded-2xl bg-primary-soft text-primary active:scale-95"
            >
              <Volume2 className="size-8" />
            </button>
          </div>
        </div>
        <p className="mt-5 text-center text-sm text-muted-foreground">{t("welcomeSub")}</p>
      </div>
    </div>
  );
}
