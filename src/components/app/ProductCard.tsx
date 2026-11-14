import { Link } from "@tanstack/react-router";
import { BadgeCheck, Check, Plus, Store } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { categories, getSeller, listingsForProduct, priceStats, type Product } from "@/lib/data";
import { formatINR, quote } from "@/lib/pricing";
import { useApp } from "@/lib/app-context";
import { bestListing, compareKey } from "./catalog";
import { SpeakButton } from "./SpeakButton";
import { TrendBadge } from "./TrendBadge";

export function ProductCard({ product }: { product: Product }) {
  const { t, tb, compare, toggleCompare } = useApp();
  const best = bestListing(product.id);
  const seller = getSeller(best.sellerId)!;
  const q = quote(best, product, seller, 1);
  const stats = priceStats(product.id);
  const count = listingsForProduct(product.id).length;
  const category = categories.find((c) => c.id === product.category)!;
  const key = compareKey(product.id, best.sellerId);
  const inCompare = compare.includes(key);
  const unitLabel = product.measure === "kg" ? t("perKg") : t("perL");

  const readout =
    `${tb(product.name)}, ${tb(product.pack)}. ${t("lowestPrice")} ${Math.round(best.price)} ${tb({ en: "rupees", te: "రూపాయలు" })}, ${tb(seller.name)}. ` +
    `${t("offers")}: ${best.offers.map((o) => tb(o)).join(". ")}`;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-card transition-shadow hover:shadow-lift">
      <Link to="/product/$productId" params={{ productId: product.id }} className="relative block">
        <img
          src={product.image}
          alt={tb(product.name)}
          className="aspect-[4/3] w-full bg-muted object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
          width={816}
          height={612}
        />
        <span className="absolute left-3 top-3 rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground shadow-card">
          {tb(category.name)}
        </span>
        {stats.lowest30d && (
          <span className="absolute bottom-3 left-3 rounded-full bg-gold px-3 py-1 text-xs font-bold text-accent-foreground shadow-gold">
            {t("lowest30")}
          </span>
        )}
      </Link>
      <SpeakButton text={readout} className="absolute right-3 top-3 bg-card shadow-card" />
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="font-semibold uppercase tracking-wide text-muted-foreground">{product.brand}</span>
          <span className="text-muted-foreground">·</span>
          <span className="font-semibold text-muted-foreground">{tb(product.pack)}</span>
        </div>
        <Link to="/product/$productId" params={{ productId: product.id }}>
          <h3 className="font-display text-lg font-bold leading-snug text-foreground">{tb(product.name)}</h3>
        </Link>
        {product.govtMrp && (
          <span className="inline-flex w-fit items-center gap-1 text-xs font-semibold text-primary">
            <BadgeCheck className="size-4" /> {t("govtMrp")}
          </span>
        )}
        <div className="mt-auto flex items-end justify-between gap-2 pt-1">
          <div>
            <p className="text-xs font-semibold text-muted-foreground">{t("lowestPrice")}</p>
            <p className="font-display text-2xl font-extrabold leading-none text-primary">{formatINR(best.price)}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {formatINR(q.perMeasure)} {unitLabel} · {t("mrp")} <s>{formatINR(product.mrp)}</s>
            </p>
          </div>
          <TrendBadge stats={stats} />
        </div>
        <div className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
          <Store className="size-4" />
          {count} {t("sellersCount")}
        </div>
        <div className="mt-2 grid grid-cols-[1fr_auto] gap-2">
          <Link
            to="/product/$productId"
            params={{ productId: product.id }}
            className="inline-flex h-12 items-center justify-center rounded-xl bg-primary px-4 text-base font-semibold text-primary-foreground shadow-card hover:bg-primary/90"
          >
            {t("compareSellers")}
          </Link>
          <button
            type="button"
            onClick={() => {
              if (!toggleCompare(key)) toast.error(t("compareMax"));
            }}
            aria-pressed={inCompare}
            className={cn(
              "inline-flex h-12 items-center gap-1.5 rounded-xl border-2 px-3 text-sm font-semibold transition-colors",
              inCompare ? "border-primary bg-primary-soft text-primary" : "border-border text-foreground hover:border-primary",
            )}
          >
            {inCompare ? <Check className="size-5" /> : <Plus className="size-5" />}
            {t("compare")}
          </button>
        </div>
      </div>
    </article>
  );
}
