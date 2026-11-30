import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { BadgeCheck, Clock, MapPin, Navigation, Phone, Search, Star, Tag, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { VoiceInput } from "@/components/app/VoiceInput";
import { SpeakButton } from "@/components/app/SpeakButton";
import { AvailabilityBadge } from "@/components/app/AvailabilityBadge";
import { mapsUrl } from "@/components/app/catalog";
import { fetchPublicShops, type ShopWithProducts } from "@/lib/cloud";
import { mergePublicShops, readAllLocalShops } from "@/lib/local-shop";
import { getProduct, listingsForSeller, sellers, todaysOffers, type Seller } from "@/lib/data";
import { formatINR } from "@/lib/pricing";
import { useApp } from "@/lib/app-context";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/sellers")({
  head: () => ({
    meta: [
      { title: "Registered Sellers & Offers – AgriCompare" },
      { name: "description", content: "Find government-registered fertilizer, seed and pesticide sellers near your village or pincode, with full address, phone, delivery time and today's offers." },
      { property: "og:title", content: "Registered Agri Input Sellers Near You – AgriCompare" },
      { property: "og:description", content: "Sellers by village, mandal or pincode with addresses, offers and delivery details." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SellersPage,
});

function matches(s: Seller, needle: string) {
  const hay = [s.name, s.mandal, s.district, s.state, s.street].flatMap((b) => [b.en, b.te]).join(" ").toLowerCase() + " " + s.pincode;
  return needle.split(/[\s,]+/).filter(Boolean).some((w) => hay.includes(w));
}

function matchesPublicShop(s: ShopWithProducts, needle: string) {
  const hay = [s.name, s.owner_name, s.street, s.village, s.mandal, s.district, s.state, s.pincode].join(" ").toLowerCase();
  return needle.split(/[\s,]+/).filter(Boolean).some((w) => hay.includes(w));
}

function SellersPage() {
  const { t, tb, hydrated } = useApp();
  const [q, setQ] = useState("");

  const { data: cloudShops = [] } = useQuery({
    queryKey: ["public-shops"],
    queryFn: fetchPublicShops,
    staleTime: 60_000,
  });

  const userShops = useMemo(() => {
    const merged = mergePublicShops(cloudShops, hydrated ? readAllLocalShops() : []);
    const needle = q.trim().toLowerCase();
    if (!needle) return merged;
    const filtered = merged.filter((s) => matchesPublicShop(s, needle));
    return filtered.length ? filtered : merged;
  }, [cloudShops, hydrated, q]);

  const { list, noMatch } = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const pin = Number(needle.match(/\d{6}/)?.[0] ?? NaN);
    let list = needle ? sellers.filter((s) => matches(s, needle)) : [...sellers];
    const publicMatched = needle ? mergePublicShops(cloudShops, hydrated ? readAllLocalShops() : []).some((s) => matchesPublicShop(s, needle)) : false;
    const noMatch = needle.length > 0 && list.length === 0 && !publicMatched && Number.isNaN(pin);
    if (list.length === 0) list = [...sellers];
    list.sort((a, b) => (Number.isNaN(pin) ? a.distanceKm - b.distanceKm : Math.abs(Number(a.pincode) - pin) - Math.abs(Number(b.pincode) - pin)));
    return { list, noMatch };
  }, [q, cloudShops, hydrated]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <h1 className="font-display text-3xl font-extrabold text-primary">{t("sellersTitle")}</h1>
      <p className="text-lg text-muted-foreground">{t("findSellers")}</p>
      <div className="mt-4 max-w-2xl">
        <VoiceInput value={q} onChange={setQ} placeholder={t("villagePincode")} sample={tb({ en: "Tenali", te: "తెనాలి" })} icon={<Search />} />
      </div>

      <div className="-mx-4 mt-5 flex snap-x gap-3 overflow-x-auto px-4 pb-2">
        {todaysOffers.map((o) => (
          <div
            key={o.title.en}
            className={cn(
              "w-[80%] shrink-0 snap-start rounded-3xl p-4 shadow-card sm:w-[45%] lg:w-[32%]",
              o.tone === "gold" && "bg-gold text-accent-foreground",
              o.tone === "green" && "bg-field text-primary-foreground",
              o.tone === "white" && "border-2 border-primary bg-card",
            )}
          >
            <p className="font-display text-lg font-extrabold">{tb(o.title)}</p>
            <p className="text-sm font-medium opacity-95">{tb(o.body)}</p>
          </div>
        ))}
      </div>

      {noMatch && <p className="mt-4 rounded-2xl bg-accent-soft p-3 font-semibold">{t("noSellers")}</p>}

      {userShops.length > 0 && (
        <section className="mt-6">
          <h2 className="font-display text-2xl font-extrabold text-primary">{t("shopsOnApp")} ({userShops.length})</h2>
          <p className="text-sm text-muted-foreground">{t("shopsOnAppSub")}</p>
          <div className="mt-3 grid gap-4 lg:grid-cols-2">
            {userShops.map((shop) => {
              const addr = [shop.street, shop.village, shop.mandal, shop.district, `${shop.state} ${shop.pincode}`].filter(Boolean).join(", ");
              return (
                <article key={shop.id} className="flex flex-col rounded-3xl border-2 border-primary/25 bg-card p-4 shadow-card md:p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-display text-xl font-extrabold leading-snug">{shop.name}</h3>
                      <p className="text-sm text-muted-foreground">{shop.owner_name}</p>
                      {shop.license && <p className="mt-1 text-xs text-muted-foreground">{t("license")}: {shop.license}</p>}
                    </div>
                    <SpeakButton text={`${shop.name}. ${addr}.`} />
                  </div>
                  <p className="mt-3 flex gap-2 text-sm">
                    <MapPin className="mt-0.5 size-5 shrink-0 text-primary" />
                    <span>{addr}</span>
                  </p>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                    {shop.hours && <span className="inline-flex items-center gap-1"><Clock className="size-4" /> {shop.hours}</span>}
                    <span className="inline-flex items-center gap-1">
                      <Truck className="size-4" /> {shop.delivery_km > 0 ? `${t("homeDeliveryUpTo")} ${shop.delivery_km} ${t("km")}` : t("pickupOnly")}
                    </span>
                  </div>
                  {shop.description && <p className="mt-2 text-sm text-muted-foreground">{shop.description}</p>}
                  {shop.shop_products.length > 0 && (
                    <>
                      <p className="mb-2 mt-4 font-bold">{t("productsAvailable")} ({shop.shop_products.length})</p>
                      <ul className="grid gap-2 sm:grid-cols-2">
                        {shop.shop_products.map((sp) => {
                          const p = getProduct(sp.product_id);
                          if (!p) return null;
                          return (
                            <li key={sp.id}>
                              <Link to="/product/$productId" params={{ productId: p.id }} className="flex flex-col gap-1.5 rounded-2xl bg-muted p-2.5 transition-colors hover:bg-primary-soft">
                                <div className="flex items-center gap-2">
                                  <img src={p.image} alt="" className="size-10 shrink-0 rounded-xl object-cover" width={40} height={40} loading="lazy" />
                                  <span className="min-w-0 flex-1 truncate text-sm font-semibold">{tb(p.name)}</span>
                                  <span className="text-sm font-extrabold text-primary">{formatINR(sp.price)}</span>
                                </div>
                                <AvailabilityBadge stock={sp.stock} />
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </>
                  )}
                  <div className="mt-auto grid grid-cols-2 gap-2 pt-4">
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

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        {list.map((s) => {
          const items = listingsForSeller(s.id);
          const addr = `${tb(s.street)}, ${tb(s.mandal)}, ${tb(s.district)} ${t("pincode")} ${s.pincode}, ${tb(s.state)}`;
          return (
            <article key={s.id} className="flex flex-col rounded-3xl border border-border bg-card p-4 shadow-card md:p-5">
              <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-xl font-extrabold leading-snug">{tb(s.name)}</h2>
                  <p className="text-sm text-muted-foreground">{tb(s.owner)}</p>
                  <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-success-soft px-2.5 py-1 text-xs font-bold text-success">
                    <BadgeCheck className="size-4" /> {t("verified")}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {t("license")}: {s.license}
                  </p>
                </div>
                <SpeakButton text={`${tb(s.name)}. ${t("address")}: ${addr}. ${s.shopOffers.map((o) => tb(o)).join(". ")}`} />
              </div>
              <p className="mt-3 flex gap-2">
                <MapPin className="mt-1 size-5 shrink-0 text-primary" />
                <span>
                  {addr}
                  <span className="block font-bold text-primary">
                    {s.distanceKm} {t("kmAway")}
                  </span>
                </span>
              </p>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <Star className="size-4 fill-accent text-accent" /> {s.rating}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="size-4" /> {t("hours")}: {s.hours}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Truck className="size-4" /> {tb(s.deliveryTime)}
                </span>
              </div>
              <div className="mt-3 rounded-2xl border-2 border-dashed border-accent bg-accent-soft p-3">
                <p className="mb-1 flex items-center gap-1.5 text-sm font-extrabold uppercase tracking-wide">
                  <Tag className="size-4" /> {t("shopOffers")}
                </p>
                {s.shopOffers.map((o) => (
                  <p key={o.en} className="font-semibold">
                    {tb(o)}
                  </p>
                ))}
              </div>
              <p className="mb-2 mt-4 font-bold">
                {t("productsAvailable")} ({items.length})
              </p>
              <ul className="grid gap-2 sm:grid-cols-2">
                {items.map((l) => {
                  const p = getProduct(l.productId)!;
                  return (
                    <li key={l.productId}>
                      <Link
                        to="/product/$productId"
                        params={{ productId: p.id }}
                        className="flex items-center gap-2 rounded-2xl bg-muted p-2 transition-colors hover:bg-primary-soft"
                      >
                        <img src={p.image} alt="" className="size-10 shrink-0 rounded-xl object-cover" width={40} height={40} loading="lazy" />
                        <span className="min-w-0 flex-1 truncate text-sm font-semibold">{tb(p.name)}</span>
                        <span className="text-sm font-extrabold text-primary">{formatINR(l.price)}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-auto grid grid-cols-2 gap-2 pt-4">
                <Button variant="soft" size="touch" asChild>
                  <a href={mapsUrl(`${s.street.en}, ${s.mandal.en}, ${s.district.en}, ${s.pincode}`)} target="_blank" rel="noreferrer">
                    <Navigation /> {t("viewMap")}
                  </a>
                </Button>
                <Button size="touch" asChild>
                  <a href={`tel:${s.phone}`}>
                    <Phone /> {t("callSeller")}
                  </a>
                </Button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
