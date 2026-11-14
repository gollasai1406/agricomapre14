import { useNavigate } from "@tanstack/react-router";
import { BadgeCheck, Check, Clock, MapPin, Navigation, Phone, Plus, ShoppingCart, Star, Tag, Zap } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Listing, Product, Seller } from "@/lib/data";
import { formatINR, quote } from "@/lib/pricing";
import { useApp } from "@/lib/app-context";
import { compareKey, mapsUrl } from "./catalog";
import { SpeakButton } from "./SpeakButton";

export function SellerListingCard({
  product,
  seller,
  listing,
  qty,
  best,
}: {
  product: Product;
  seller: Seller;
  listing: Listing;
  qty: number;
  best: boolean;
}) {
  const { t, tb, addToCart, compare, toggleCompare } = useApp();
  const navigate = useNavigate();
  const q = quote(listing, product, seller, qty);
  const key = compareKey(product.id, seller.id);
  const inCompare = compare.includes(key);
  const fullAddress = `${tb(seller.street)}, ${tb(seller.mandal)}, ${tb(seller.district)} ${t("pincode")} ${seller.pincode}, ${tb(seller.state)}`;
  const unitLabel = product.measure === "kg" ? t("perKg") : t("perL");

  const readout = `${tb(seller.name)}. ${t("price")} ${Math.round(listing.price)} ${tb({ en: "rupees", te: "రూపాయలు" })}. ${t("address")}: ${fullAddress}. ${t("offers")}: ${listing.offers.map((o) => tb(o)).join(". ")}`;

  return (
    <article className={cn("overflow-hidden rounded-3xl border-2 bg-card shadow-card", best ? "border-accent" : "border-border")}>
      {best && (
        <div className="flex items-center gap-2 bg-gold px-4 py-2 text-sm font-extrabold text-accent-foreground">
          <Zap className="size-4" /> {t("bestDeal")} · {formatINR(q.total)}
        </div>
      )}
      <div className="grid gap-4 p-4 md:grid-cols-[1.2fr_1fr] md:p-5">
        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-xl font-extrabold leading-snug">{tb(seller.name)}</h3>
              <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-success-soft px-2.5 py-1 text-xs font-bold text-success">
                <BadgeCheck className="size-4" /> {t("verified")}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {t("license")}: {seller.license}
              </p>
            </div>
            <SpeakButton text={readout} />
          </div>
          <div className="flex gap-2 text-base">
            <MapPin className="mt-1 size-5 shrink-0 text-primary" />
            <p>
              {fullAddress}
              <span className="mt-0.5 block font-bold text-primary">
                {seller.distanceKm} {t("kmAway")}
              </span>
            </p>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Star className="size-4 fill-accent text-accent" /> {seller.rating}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="size-4" /> {t("deliveryTime")}: {tb(seller.deliveryTime)}
            </span>
            <span>
              {listing.stock} {t("stock")}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="soft" size="touch" asChild>
              <a href={mapsUrl(`${seller.street.en}, ${seller.mandal.en}, ${seller.district.en}, ${seller.pincode}`)} target="_blank" rel="noreferrer">
                <Navigation /> {t("viewMap")}
              </a>
            </Button>
            <Button variant="soft" size="touch" asChild>
              <a href={`tel:${seller.phone}`}>
                <Phone /> {t("callSeller")}
              </a>
            </Button>
          </div>
          <div className="rounded-2xl border-2 border-dashed border-accent bg-accent-soft p-3">
            <p className="mb-1.5 flex items-center gap-1.5 text-sm font-extrabold uppercase tracking-wide text-accent-foreground">
              <Tag className="size-4" /> {t("offers")}
            </p>
            <ul className="space-y-1">
              {[...listing.offers, ...seller.shopOffers].map((o) => (
                <li key={o.en} className="flex gap-2 font-semibold">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent-foreground" />
                  {tb(o)}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col rounded-2xl bg-muted p-4">
          <dl className="space-y-1.5 text-base">
            <div className="flex justify-between gap-2">
              <dt className="text-muted-foreground">
                {t("basePrice")} ({formatINR(listing.price)} × {q.qty})
              </dt>
              <dd className="font-semibold">{formatINR(q.base)}</dd>
            </div>
            <div className="flex justify-between gap-2 text-xs text-muted-foreground">
              <dt>{t("mrp")}</dt>
              <dd>
                <s>{formatINR(product.mrp)}</s> · {formatINR(q.perMeasure)} {unitLabel}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted-foreground">{t("bulkSaving")}</dt>
              <dd className={cn("font-semibold", q.discount > 0 ? "text-success" : "text-muted-foreground")}>
                {q.discount > 0 ? `− ${formatINR(q.discount)}` : "—"}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted-foreground">{t("delivery")}</dt>
              <dd className={cn("font-semibold", q.deliveryFee === 0 && "text-success")}>{q.deliveryFee === 0 ? t("free") : formatINR(q.deliveryFee)}</dd>
            </div>
            <div className="mt-2 flex items-end justify-between gap-2 border-t border-border pt-2">
              <dt className="font-display text-lg font-bold">{t("total")}</dt>
              <dd className="font-display text-3xl font-extrabold text-primary">{formatINR(q.total)}</dd>
            </div>
            {q.savings > 0 && (
              <p className="rounded-xl bg-success-soft px-3 py-1.5 text-center text-sm font-bold text-success">
                {t("youSave")}: {formatINR(q.savings)}
              </p>
            )}
          </dl>
          <div className="mt-auto grid gap-2 pt-4">
            <Button
              size="xl"
              variant="gold"
              onClick={() => {
                addToCart({ productId: product.id, sellerId: seller.id, qty: Math.max(1, qty) });
                navigate({ to: "/cart" });
              }}
            >
              <Zap /> {t("buyNow")}
            </Button>
            <div className="grid grid-cols-[1fr_auto] gap-2">
              <Button
                size="touch"
                onClick={() => {
                  addToCart({ productId: product.id, sellerId: seller.id, qty: Math.max(1, qty) });
                  toast.success(`${t("added")} · ${tb(product.name)} × ${Math.max(1, qty)}`);
                }}
              >
                <ShoppingCart /> {t("addToCart")}
              </Button>
              <Button
                size="touch"
                variant={inCompare ? "soft" : "outline"}
                aria-pressed={inCompare}
                onClick={() => {
                  if (!toggleCompare(key)) toast.error(t("compareMax"));
                }}
              >
                {inCompare ? <Check /> : <Plus />} {t("compare")}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
