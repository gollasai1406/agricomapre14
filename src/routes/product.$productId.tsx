import { useMemo, useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, BadgeCheck, Calculator, MapPin, Minus, Navigation, Package, Phone, Plus, TrendingDown, Truck, ZoomIn } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { VoiceInput } from "@/components/app/VoiceInput";
import { SpeakButton } from "@/components/app/SpeakButton";
import { AvailabilityBadge } from "@/components/app/AvailabilityBadge";
import { PriceHistoryChart } from "@/components/app/PriceHistoryChart";
import { SellerListingCard } from "@/components/app/SellerListingCard";
import { TrendBadge } from "@/components/app/TrendBadge";
import { mapsUrl } from "@/components/app/catalog";
import { fetchPublicShops } from "@/lib/cloud";
import { mergePublicShops, readAllLocalShops } from "@/lib/local-shop";
import { categories, getProduct, getSeller, listingsForProduct, priceStats } from "@/lib/data";
import { formatINR, quote } from "@/lib/pricing";
import { useApp } from "@/lib/app-context";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/product/$productId")({
  loader: ({ params }) => {
    const product = getProduct(params.productId);
    if (!product) throw notFound();
    return { productId: product.id };
  },
  head: ({ loaderData }) => {
    const p = loaderData ? getProduct(loaderData.productId) : undefined;
    if (!p) return { meta: [{ title: "Product unavailable – AgriCompare" }, { name: "robots", content: "noindex" }] };
    const s = priceStats(p.id);
    const title = `${p.name.en} ${p.pack.en} – compare ${listingsForProduct(p.id).length} sellers | AgriCompare`;
    const desc = `${p.name.en} (${p.name.te}) from ₹${s.min}. Compare price, offers and delivery across registered sellers in Andhra Pradesh and Telangana.`;
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "product" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  notFoundComponent: () => (
    <div className="mx-auto max-w-md px-4 py-16 text-center">
      <h1 className="font-display text-2xl font-bold">Product not found</h1>
      <Link to="/compare" search={{}} className="mt-4 inline-block font-bold text-primary">
        ← Compare prices
      </Link>
    </div>
  ),
  component: ProductPage,
});

function ProductPage() {
  const { productId } = Route.useLoaderData();
  const product = getProduct(productId)!;
  const { t, tb, lang, hydrated } = useApp();
  const [qtyText, setQtyText] = useState("1");
  const [sort, setSort] = useState<"total" | "nearest">("total");
  const [zoom, setZoom] = useState(false);
  const { data: cloudShops = [] } = useQuery({ queryKey: ["public-shops"], queryFn: fetchPublicShops, staleTime: 60_000 });
  const communityOffers = useMemo(() => {
    const shops = mergePublicShops(cloudShops, hydrated ? readAllLocalShops() : []);
    return shops.flatMap((shop) => {
      const match = shop.shop_products.find((sp) => sp.product_id === product.id);
      return match ? [{ shop, item: match }] : [];
    });
  }, [cloudShops, hydrated, product.id]);
  const qty = Math.max(1, Math.min(999, Number(qtyText) || 1));
  const stats = priceStats(product.id);
  const category = categories.find((c) => c.id === product.category)!;
  const other: "en" | "te" = lang === "en" ? "te" : "en";

  const rows = useMemo(() => {
    return listingsForProduct(product.id)
      .map((l) => {
        const s = getSeller(l.sellerId)!;
        return { l, s, q: quote(l, product, s, qty) };
      })
      .sort((a, b) => (sort === "total" ? a.q.total - b.q.total : a.s.distanceKm - b.s.distanceKm));
  }, [product, qty, sort]);
  const cheapestTotal = Math.min(...rows.map((r) => r.q.total));
  const worstTotal = Math.max(...rows.map((r) => r.q.total));

  const readout = `${tb(product.name)}, ${tb(product.pack)}. ${t("lowestPrice")} ${Math.round(stats.min)} ${tb({ en: "rupees", te: "రూపాయలు" })}. ${t("bestDeal")}: ${tb(rows[0]!.s.name)}, ${rows[0]!.l.offers.map((o) => tb(o)).join(". ")}`;

  return (
    <div className="mx-auto max-w-6xl px-4 py-5">
      <Link to="/compare" search={{}} className="inline-flex h-11 items-center gap-1 font-semibold text-primary">
        <ArrowLeft className="size-5" /> {t("navCompare")}
      </Link>

      <section className="mt-2 grid gap-6 md:grid-cols-[minmax(0,420px)_1fr]">
        <button type="button" onClick={() => setZoom(true)} className="group relative overflow-hidden rounded-3xl bg-card shadow-card">
          <img src={product.image} alt={tb(product.name)} className="aspect-square w-full object-cover" width={816} height={816} />
          <span className="absolute left-3 top-3 rounded-full bg-primary px-3 py-1 text-sm font-bold text-primary-foreground">{tb(category.name)}</span>
          <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-card/95 px-3 py-1.5 text-sm font-semibold shadow-card">
            <ZoomIn className="size-4" /> {t("tapToZoom")}
          </span>
        </button>

        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold uppercase tracking-wide text-muted-foreground">{product.brand}</p>
              <h1 className="font-display text-3xl font-extrabold leading-tight md:text-4xl">{tb(product.name)}</h1>
              <p className="text-lg text-muted-foreground">{product.name[other]}</p>
            </div>
            <SpeakButton text={readout} className="size-14" />
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1.5 text-sm font-semibold">
              <Package className="size-4" /> {tb(product.pack)}
            </span>
            {stats.lowest30d && (
              <span className="inline-flex items-center gap-1 rounded-full bg-gold px-3 py-1.5 text-sm font-bold text-accent-foreground">
                <TrendingDown className="size-4" /> {t("lowest30")}
              </span>
            )}
            {product.govtMrp && (
              <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-3 py-1.5 text-sm font-bold text-success">
                <BadgeCheck className="size-4" /> {t("govtMrp")}
              </span>
            )}
            <TrendBadge stats={stats} className="py-1.5 text-sm" />
          </div>
          <p className="text-base">{tb(product.description)}</p>
          <div className="grid grid-cols-3 gap-2 text-center">
            {([
              ["min", stats.min, "bg-success-soft text-success"],
              ["avg", stats.avg, "bg-card text-foreground"],
              ["max", stats.max, "bg-destructive-soft text-destructive"],
            ] as const).map(([k, v, cls]) => (
              <div key={k} className={cn("rounded-2xl p-3 shadow-card", cls)}>
                <p className="text-xs font-bold uppercase tracking-wide opacity-80">{t(k)}</p>
                <p className="font-display text-xl font-extrabold">{formatINR(v)}</p>
              </div>
            ))}
          </div>
          <div className="rounded-3xl bg-card p-4 shadow-card">
            <h2 className="mb-2 font-display text-lg font-bold">{t("priceHistory")}</h2>
            <PriceHistoryChart data={stats.history} />
          </div>
        </div>
      </section>

      {/* Quantity & bulk calculator */}
      <section className="sticky top-16 z-20 -mx-4 mt-8 border-y border-border bg-background/95 px-4 py-3 backdrop-blur md:static md:mx-0 md:rounded-3xl md:border md:bg-card md:p-5 md:shadow-card">
        <div className="flex flex-col gap-3 md:flex-row md:items-end">
          <div className="flex-1">
            <p className="mb-1.5 flex items-center gap-2 font-display text-lg font-bold">
              <Calculator className="size-5 text-primary" /> {t("bulkCalc")}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setQtyText(String(Math.max(1, qty - 1)))}
                className="grid size-14 shrink-0 place-items-center rounded-2xl bg-secondary text-secondary-foreground active:scale-95"
                aria-label="−1"
              >
                <Minus className="size-6" />
              </button>
              <VoiceInput
                kind="number"
                value={qtyText}
                onChange={setQtyText}
                ariaLabel={t("howMany")}
                placeholder={t("howMany")}
                sample={lang === "te" ? "పది" : "10"}
                maxLength={3}
                className="max-w-[220px]"
              />
              <button
                type="button"
                onClick={() => setQtyText(String(Math.min(999, qty + 1)))}
                className="grid size-14 shrink-0 place-items-center rounded-2xl bg-secondary text-secondary-foreground active:scale-95"
                aria-label="+1"
              >
                <Plus className="size-6" />
              </button>
              <span className="hidden text-lg font-semibold text-muted-foreground sm:inline">× {tb(product.unit)}</span>
            </div>
          </div>
          {worstTotal > cheapestTotal && (
            <p className="rounded-2xl bg-success-soft px-4 py-3 font-bold text-success">
              {t("bestDeal")}: {formatINR(cheapestTotal)} · {tb({ en: "save up to", te: "గరిష్ట ఆదా" })} {formatINR(worstTotal - cheapestTotal)}
            </p>
          )}
        </div>
      </section>

      <section className="mt-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-2xl font-extrabold">
            {t("sellersOffering")} ({rows.length})
          </h2>
          <div className="flex gap-2">
            {(
              [
                ["total", t("sortLowest")],
                ["nearest", t("sortNearest")],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setSort(k)}
                aria-pressed={sort === k}
                className={cn(
                  "h-11 rounded-xl px-4 text-sm font-semibold",
                  sort === k ? "bg-accent text-accent-foreground shadow-gold" : "bg-secondary text-secondary-foreground",
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-4">
          {rows.map(({ l, s, q }) => (
            <SellerListingCard key={s.id} product={product} seller={s} listing={l} qty={qty} best={q.total === cheapestTotal} />
          ))}
        </div>
      </section>

      {communityOffers.length > 0 && (
        <section className="mt-8">
          <h2 className="font-display text-2xl font-extrabold text-primary">{t("shopsOnApp")} ({communityOffers.length})</h2>
          <p className="mb-3 text-sm text-muted-foreground">{t("shopsOnAppSub")}</p>
          <div className="space-y-3">
            {communityOffers.map(({ shop, item }) => {
              const addr = [shop.street, shop.village, shop.mandal, shop.district, shop.pincode].filter(Boolean).join(", ");
              return (
                <article key={item.id} className="rounded-3xl border border-border bg-card p-4 shadow-card md:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display text-xl font-extrabold">{shop.name}</h3>
                      <p className="text-sm text-muted-foreground">{shop.owner_name}</p>
                      <AvailabilityBadge stock={item.stock} className="mt-1.5" />
                    </div>
                    <div className="text-right">
                      <p className="font-display text-2xl font-extrabold text-primary">{formatINR(item.price)}</p>
                      <p className="text-xs text-muted-foreground">{tb(product.pack)}</p>
                    </div>
                  </div>
                  <p className="mt-3 flex items-start gap-2 text-sm"><MapPin className="mt-0.5 size-4 shrink-0 text-primary" /><span>{addr}</span></p>
                  <p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                    <Truck className="size-4 shrink-0" />
                    <span>{shop.delivery_km > 0 ? `${t("homeDeliveryUpTo")} ${shop.delivery_km} ${t("km")}` : t("pickupOnly")}</span>
                  </p>
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <Button variant="soft" size="touch" asChild>
                      <a href={mapsUrl(addr)} target="_blank" rel="noreferrer"><Navigation /> {t("viewMap")}</a>
                    </Button>
                    <Button size="touch" asChild>
                      <a href={`tel:${shop.phone}`}><Phone /> {t("callSeller")}</a>
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      <Dialog open={zoom} onOpenChange={setZoom}>
        <DialogContent className="max-w-3xl overflow-hidden rounded-3xl bg-card p-0">
          <DialogTitle className="sr-only">{tb(product.name)}</DialogTitle>
          <img src={product.image} alt={tb(product.name)} className="max-h-[85vh] w-full object-contain" width={816} height={816} />
        </DialogContent>
      </Dialog>
    </div>
  );
}
