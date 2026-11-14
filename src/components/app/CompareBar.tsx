import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { MapPin, Scale, ShoppingCart, Tag, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useApp } from "@/lib/app-context";
import { formatINR, quote } from "@/lib/pricing";
import { resolveCompareKey } from "./catalog";

export function CompareBar() {
  const { compare, toggleCompare, clearCompare, t, tb, addToCart } = useApp();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const items = compare.map(resolveCompareKey).filter((x): x is NonNullable<typeof x> => Boolean(x));
  if (items.length === 0) return null;

  return (
    <>
      <div className="fixed inset-x-3 bottom-[84px] z-30 mx-auto max-w-xl lg:bottom-6">
        <div className="flex items-center gap-3 rounded-2xl bg-primary-deep p-2.5 pl-4 text-primary-foreground shadow-lift">
          <Scale className="size-6 shrink-0 text-accent" />
          <div className="flex -space-x-3">
            {items.map((i) => (
              <img key={i.key} src={i.product.image} alt="" className="size-10 rounded-full border-2 border-primary-deep bg-card object-cover" width={40} height={40} />
            ))}
          </div>
          <span className="min-w-0 flex-1 truncate font-semibold">
            {t("comparing")} {items.length}/3
          </span>
          <button type="button" onClick={clearCompare} className="grid size-11 place-items-center rounded-xl hover:bg-primary-foreground/10" aria-label={t("clear")}>
            <Trash2 className="size-5" />
          </button>
          <Button variant="gold" size="touch" onClick={() => setOpen(true)} disabled={items.length < 2}>
            {t("compareNow")}
          </Button>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[92vh] max-w-5xl overflow-y-auto rounded-3xl bg-background p-4 sm:p-6">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl font-extrabold text-primary">{t("sideBySide")}</DialogTitle>
            <DialogDescription>{t("compareMax")}</DialogDescription>
          </DialogHeader>
          <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            <div className="grid min-w-[640px] gap-3" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
              {items.map(({ product, seller, listing, key }) => {
                const q = quote(listing, product, seller, 1);
                const cheapest = Math.min(...items.map((i) => quote(i.listing, i.product, i.seller, 1).perMeasure)) === q.perMeasure;
                return (
                  <div key={key} className="relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-card">
                    <button
                      type="button"
                      onClick={() => toggleCompare(key)}
                      className="absolute right-2 top-2 z-10 grid size-10 place-items-center rounded-full bg-card/90 shadow-card"
                      aria-label={t("remove")}
                    >
                      <X className="size-5" />
                    </button>
                    {cheapest && (
                      <span className="absolute left-2 top-2 z-10 rounded-full bg-gold px-3 py-1 text-xs font-bold text-accent-foreground">{t("bestDeal")}</span>
                    )}
                    <img src={product.image} alt={tb(product.name)} className="aspect-square w-full bg-muted object-cover" loading="lazy" width={300} height={300} />
                    <dl className="flex flex-1 flex-col divide-y divide-border text-sm">
                      <Row label={t("product")}>
                        <span className="font-display text-base font-bold leading-snug">{tb(product.name)}</span>
                      </Row>
                      <Row label={t("quantity")}>{tb(product.pack)}</Row>
                      <Row label={t("price")}>
                        <span className="text-xl font-extrabold text-primary">{formatINR(listing.price)}</span>
                        <span className="block text-muted-foreground">
                          {formatINR(q.perMeasure)} {product.measure === "kg" ? t("perKg") : t("perL")}
                        </span>
                      </Row>
                      <Row label={t("seller")}>
                        <span className="font-semibold">{tb(seller.name)}</span>
                      </Row>
                      <Row label={t("address")}>
                        <span className="flex gap-1">
                          <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                          <span>
                            {tb(seller.street)}, {tb(seller.mandal)}, {tb(seller.district)} – {seller.pincode} · {seller.distanceKm} {t("kmAway")}
                          </span>
                        </span>
                      </Row>
                      <Row label={t("deliveryTime")}>{tb(seller.deliveryTime)}</Row>
                      <Row label={t("offers")}>
                        <ul className="space-y-1">
                          {listing.offers.map((o) => (
                            <li key={o.en} className="flex gap-1 font-medium text-accent-foreground">
                              <Tag className="mt-0.5 size-4 shrink-0 text-accent" />
                              {tb(o)}
                            </li>
                          ))}
                        </ul>
                      </Row>
                    </dl>
                    <div className="grid gap-2 p-3">
                      <Button
                        variant="default"
                        size="touch"
                        onClick={() => {
                          addToCart({ productId: product.id, sellerId: seller.id, qty: 1 });
                          toast.success(t("added"));
                          setOpen(false);
                          navigate({ to: "/cart" });
                        }}
                      >
                        <ShoppingCart /> {t("buyNow")}
                      </Button>
                      <Button variant="soft" size="touch" asChild>
                        <Link to="/product/$productId" params={{ productId: product.id }} onClick={() => setOpen(false)}>
                          {t("compareSellers")}
                        </Link>
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="px-3 py-2.5">
      <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="mt-0.5">{children}</dd>
    </div>
  );
}
