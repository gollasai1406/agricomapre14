import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, BadgePercent, Gift, MapPin, Search, Sparkles, Store, Tractor, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { VoiceInput } from "@/components/app/VoiceInput";
import { Sparkline } from "@/components/app/Sparkline";
import { TrendBadge, trendOf } from "@/components/app/TrendBadge";
import { categories, getSeller, priceStats, products, todaysOffers } from "@/lib/data";
import { formatINR, orderStage } from "@/lib/pricing";
import { useApp } from "@/lib/app-context";
import { cn } from "@/lib/utils";
import heroFields from "@/assets/hero-fields.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AgriCompare – Today's Fertilizer, Seed & Pesticide Prices" },
      { name: "description", content: "Live minimum, average and maximum prices for Urea, DAP, seeds and pesticides from registered sellers near you. Telugu and English with voice search." },
      { property: "og:title", content: "AgriCompare – Today's Agri Input Prices" },
      { property: "og:description", content: "Compare Urea, DAP, seed and pesticide prices from registered sellers near you, in Telugu or English." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

const featured = ["urea-45", "dap-50", "cotton-bt", "paddy-bpt5204", "npk-191919", "chlorpyrifos"];

function Dashboard() {
  const { t, tb, orders, hydrated, role } = useApp();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const go = () => navigate({ to: "/compare", search: { q: query.trim() || undefined } });

  const tickerItems = products.map((p) => ({ p, s: priceStats(p.id) }));
  const activeOrders = hydrated ? orders.filter((o) => orderStage(o, Date.now()) < 3).slice(0, 3) : [];

  return (
    <div>
      {/* Greeting banner */}
      <section className="relative overflow-hidden">
        <img src={heroFields} alt="" className="absolute inset-0 size-full object-cover" width={1600} height={800} />
        <div className="absolute inset-0 bg-hero-overlay" />
        <div className="relative mx-auto max-w-6xl px-4 pb-8 pt-10 text-primary-foreground md:pb-14 md:pt-16">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-card/95 px-3 py-1.5 text-sm font-bold text-primary shadow-card">
            <MapPin className="size-4" /> {t("location")}
          </span>
          <h1 className="mt-4 font-display text-4xl font-extrabold md:text-5xl">{t("greeting")}</h1>
          <p className="mt-1 max-w-xl text-lg font-medium opacity-95 md:text-xl">{t("greetingSub")}</p>
          <form
            className="mt-6 flex max-w-2xl flex-col gap-2 sm:flex-row"
            onSubmit={(e) => {
              e.preventDefault();
              go();
            }}
          >
            <VoiceInput
              size="xl"
              value={query}
              onChange={setQuery}
              placeholder={t("searchPlaceholder")}
              sample={tb({ en: "Urea", te: "యూరియా" })}
              icon={<Search />}
              onSubmit={go}
              className="text-foreground"
            />
            <Button type="submit" variant="gold" size="xl" className="h-16 sm:w-auto">
              {t("search")}
            </Button>
          </form>
        </div>
      </section>

      {/* Live price ticker */}
      <div className="overflow-hidden border-y border-primary-deep bg-primary-deep py-2.5 text-primary-foreground" aria-label={t("livePrices")}>
        <div className="flex w-max animate-ticker gap-8 whitespace-nowrap hover:[animation-play-state:paused]">
          {[...tickerItems, ...tickerItems].map(({ p, s }, i) => {
            const trend = trendOf(s);
            return (
              <Link key={`${p.id}-${i}`} to="/product/$productId" params={{ productId: p.id }} className="flex items-center gap-2 text-sm font-semibold">
                <span className="opacity-90">{tb(p.name)}</span>
                <span className="text-accent">{formatINR(s.min)}</span>
                <span className={cn(trend === "down" ? "text-success-soft" : trend === "up" ? "text-destructive-soft" : "opacity-70")}>
                  {trend === "down" ? "▼" : trend === "up" ? "▲" : "•"} {Math.abs(s.changePct7d)}%
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="mx-auto max-w-6xl space-y-10 px-4 py-8">
        {role === "seller" && (
          <section className="flex flex-col items-start justify-between gap-4 rounded-3xl border-2 border-primary bg-primary-soft p-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground">
                <Store className="size-6" />
              </span>
              <div>
                <h2 className="font-display text-xl font-extrabold text-primary">{t("sellerBanner")}</h2>
                <p className="text-sm text-muted-foreground">{t("sellerBannerSub")}</p>
              </div>
            </div>
            <Button asChild size="touch">
              <Link to="/seller">{t("navMyShop")} <ArrowRight /></Link>
            </Button>
          </section>
        )}

        {/* AI Crop Advisor */}
        <Link
          to="/advisor"
          className="flex flex-col gap-4 rounded-3xl bg-field p-5 text-primary-foreground shadow-lift transition-transform active:scale-[0.99] sm:flex-row sm:items-center md:p-6"
        >
          <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-gold text-accent-foreground shadow-gold">
            <Sparkles className="size-8" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-display text-2xl font-extrabold leading-tight">{t("advisorCta")}</span>
            <span className="mt-1 block text-base opacity-90">{t("advisorCtaSub")}</span>
          </span>
          <span className="inline-flex h-14 items-center justify-center gap-2 rounded-2xl bg-card px-6 text-lg font-bold text-primary">
            {t("askNow")} <ArrowRight className="size-5" />
          </span>
        </Link>

        {/* Categories */}
        <section>
          <h2 className="mb-4 font-display text-2xl font-extrabold">{t("categories")}</h2>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
            {categories.map((c) => (
              <Link
                key={c.id}
                to="/compare"
                search={{ cat: c.id }}
                className="group relative overflow-hidden rounded-3xl bg-card shadow-card transition-shadow hover:shadow-lift"
              >
                <img src={c.image} alt={tb(c.name)} className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" width={400} height={400} />
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-primary/95 px-4 py-3 text-primary-foreground">
                  <span className="font-display text-lg font-bold leading-tight">{tb(c.name)}</span>
                  <ArrowRight className="size-5 shrink-0" />
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Active orders */}
        {activeOrders.length > 0 && (
          <section className="rounded-3xl bg-accent-soft p-4 md:p-5">
            <div className="mb-3 flex items-center gap-2">
              <Truck className="size-6 text-primary" />
              <h2 className="font-display text-xl font-extrabold">{t("myOrders")}</h2>
            </div>
            <div className="grid gap-2 md:grid-cols-3">
              {activeOrders.map((o) => {
                const stage = orderStage(o, Date.now());
                return (
                  <Link key={o.id} to="/track" search={{ id: o.id }} className="flex items-center gap-3 rounded-2xl bg-card p-3 shadow-card">
                    <span className="grid size-12 place-items-center rounded-xl bg-primary text-primary-foreground">
                      <Tractor className="size-6" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-bold">{o.id}</span>
                      <span className="block truncate text-sm text-muted-foreground">{t(`stage${stage}` as "stage0")}</span>
                    </span>
                    <ArrowRight className="size-5 text-primary" />
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* Live price trend cards */}
        <section>
          <div className="mb-1 flex items-end justify-between gap-3">
            <h2 className="font-display text-2xl font-extrabold">{t("livePrices")}</h2>
            <Link to="/compare" search={{}} className="shrink-0 text-base font-bold text-primary">
              {t("viewAll")} →
            </Link>
          </div>
          <p className="mb-4 text-muted-foreground">{t("livePricesSub")}</p>
          <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0">
            {featured.map((id) => {
              const p = products.find((x) => x.id === id)!;
              const s = priceStats(id);
              return (
                <Link
                  key={id}
                  to="/product/$productId"
                  params={{ productId: id }}
                  className="w-[82%] shrink-0 snap-start rounded-3xl border border-border bg-card p-4 shadow-card transition-shadow hover:shadow-lift sm:w-[46%] md:w-auto"
                >
                  <div className="flex items-start gap-3">
                    <img src={p.image} alt="" className="size-16 shrink-0 rounded-2xl bg-muted object-cover" loading="lazy" width={64} height={64} />
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-base font-bold leading-snug">{tb(p.name)}</h3>
                      <p className="text-sm text-muted-foreground">{tb(p.pack)}</p>
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                    {([
                      ["min", s.min, "bg-success-soft text-success"],
                      ["avg", s.avg, "bg-muted text-foreground"],
                      ["max", s.max, "bg-destructive-soft text-destructive"],
                    ] as const).map(([k, v, cls]) => (
                      <div key={k} className={cn("rounded-xl px-1 py-2", cls)}>
                        <p className="text-[11px] font-bold uppercase tracking-wide opacity-80">{t(k)}</p>
                        <p className="text-sm font-extrabold">{formatINR(v)}</p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <TrendBadge stats={s} />
                    <span className="text-xs text-muted-foreground">
                      {t("trend30")}
                    </span>
                  </div>
                  <Sparkline data={s.history.map((h) => h.price)} trend={trendOf(s)} className="mt-1" />
                </Link>
              );
            })}
          </div>
          <p className="mt-2 text-sm text-muted-foreground">{t("priceAlertTip")}</p>
        </section>

        {/* Offers */}
        <section>
          <h2 className="mb-4 font-display text-2xl font-extrabold">{t("todaysOffers")}</h2>
          <div className="grid gap-3 md:grid-cols-3">
            {todaysOffers.map((o, i) => {
              const Icon = [BadgePercent, Gift, Truck][i] ?? Gift;
              return (
                <div
                  key={o.title.en}
                  className={cn(
                    "flex gap-4 rounded-3xl p-5 shadow-card",
                    o.tone === "gold" && "bg-gold text-accent-foreground",
                    o.tone === "green" && "bg-field text-primary-foreground",
                    o.tone === "white" && "border-2 border-primary bg-card text-card-foreground",
                  )}
                >
                  <span
                    className={cn(
                      "grid size-14 shrink-0 place-items-center rounded-2xl",
                      o.tone === "white" ? "bg-primary-soft text-primary" : "bg-card/25",
                    )}
                  >
                    <Icon className="size-7" />
                  </span>
                  <div>
                    <h3 className="font-display text-xl font-extrabold">{tb(o.title)}</h3>
                    <p className="mt-1 font-medium opacity-95">{tb(o.body)}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Sellers CTA */}
        <section className="flex flex-col items-start justify-between gap-4 rounded-3xl bg-primary-soft p-5 md:flex-row md:items-center">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-primary">{t("sellersNearYou")}</h2>
            <p className="text-muted-foreground">
              {["s1", "s5", "s2"].map((id) => tb(getSeller(id)!.name)).join(" · ")}
            </p>
          </div>
          <Button asChild size="xl">
            <Link to="/sellers">
              {t("navSellers")} <ArrowRight />
            </Link>
          </Button>
        </section>
      </div>
    </div>
  );
}
