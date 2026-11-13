import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, CreditCard, Download, Hash, Home, IndianRupee, MapPin, MessageCircle, Minus, Phone, Plus, ShoppingCart, Smartphone, Store, Trash2, Truck, User, Wallet } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { VoiceInput } from "@/components/app/VoiceInput";
import { downloadReceipt, receiptText, whatsappUrl } from "@/components/app/receipt";
import { getListing, getProduct, getSeller, type Order, type PaymentMethod } from "@/lib/data";
import { bulkDiscount, deliveryFeeFor, formatINR, round2 } from "@/lib/pricing";
import { useApp, validCartItems, type CheckoutDetails } from "@/lib/store";
import type { TKey } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "My Cart & Buy – Raithu Mitra" },
      { name: "description", content: "Review your fertilizer, seed and pesticide cart, enter delivery details by voice and pay by UPI, Kisan Credit Card, cash on delivery or pick-up." },
      { property: "og:title", content: "My Cart & Buy – Raithu Mitra" },
      { property: "og:description", content: "Checkout with UPI, KCC, cash on delivery or shop pick-up." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CartPage,
});

const payments: { id: PaymentMethod; label: TKey; icon: typeof Wallet }[] = [
  { id: "upi", label: "payUpi", icon: Smartphone },
  { id: "kcc", label: "payKcc", icon: CreditCard },
  { id: "cod", label: "payCod", icon: Wallet },
  { id: "pickup", label: "payPickup", icon: Store },
];

const emptyDetails: CheckoutDetails = { farmerName: "", phone: "", village: "", mandal: "", pincode: "", instructions: "", payment: "upi" };

export function isCheckoutValid(d: CheckoutDetails) {
  return d.farmerName.trim().length > 1 && /^[6-9]\d{9}$/.test(d.phone) && d.village.trim().length > 0 && d.mandal.trim().length > 0 && /^\d{6}$/.test(d.pincode);
}

function CartPage() {
  const { t, tb, cart, hydrated, setCartQty, removeFromCart, placeOrders } = useApp();
  const [details, setDetails] = useState<CheckoutDetails>(emptyDetails);
  const [placed, setPlaced] = useState<Order[] | null>(null);
  const [showError, setShowError] = useState(false);
  const set = <K extends keyof CheckoutDetails>(k: K) => (v: CheckoutDetails[K]) => setDetails((d) => ({ ...d, [k]: v }));

  if (placed) return <OrderSuccess orders={placed} />;

  const items = hydrated ? validCartItems(cart) : [];
  const groups = new Map<string, typeof items>();
  items.forEach((c) => groups.set(c.sellerId, [...(groups.get(c.sellerId) ?? []), c]));
  const sellerTotals = [...groups.entries()].map(([sellerId, its]) => {
    const seller = getSeller(sellerId)!;
    const subtotal = its.reduce((s, c) => {
      const l = getListing(c.productId, c.sellerId)!;
      return s + l.price * c.qty - bulkDiscount(l.price, c.qty, l.bulk);
    }, 0);
    const fee = details.payment === "pickup" ? 0 : deliveryFeeFor(seller);
    return { sellerId, subtotal: round2(subtotal), fee };
  });
  const grand = round2(sellerTotals.reduce((s, x) => s + x.subtotal + x.fee, 0));

  if (hydrated && items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <span className="mx-auto grid size-20 place-items-center rounded-3xl bg-primary-soft text-primary">
          <ShoppingCart className="size-10" />
        </span>
        <h1 className="mt-4 font-display text-3xl font-extrabold">{t("cartEmpty")}</h1>
        <p className="mt-1 text-lg text-muted-foreground">{t("cartEmptySub")}</p>
        <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
          <Button size="xl" asChild>
            <Link to="/compare" search={{}}>
              {t("startShopping")}
            </Link>
          </Button>
          <Button size="xl" variant="gold" asChild>
            <Link to="/advisor">{t("navAdvisor")}</Link>
          </Button>
        </div>
      </div>
    );
  }

  const submit = () => {
    if (!isCheckoutValid(details)) {
      setShowError(true);
      toast.error(t("fillRequired"));
      return;
    }
    const created = placeOrders(details);
    setPlaced(created);
    toast.success(t("orderPlaced"));
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <h1 className="font-display text-3xl font-extrabold text-primary">{t("cartTitle")}</h1>
      <div className="mt-4 grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <div className="space-y-4">
          {[...groups.entries()].map(([sellerId, its]) => {
            const seller = getSeller(sellerId)!;
            const tot = sellerTotals.find((x) => x.sellerId === sellerId)!;
            return (
              <section key={sellerId} className="overflow-hidden rounded-3xl border border-border bg-card shadow-card">
                <div className="flex items-center gap-2 bg-primary-soft px-4 py-3">
                  <Store className="size-5 text-primary" />
                  <h2 className="font-display text-lg font-bold text-primary">{tb(seller.name)}</h2>
                  <span className="ml-auto text-sm text-muted-foreground">{tb(seller.deliveryTime)}</span>
                </div>
                <ul className="divide-y divide-border">
                  {its.map((c) => {
                    const p = getProduct(c.productId)!;
                    const l = getListing(c.productId, c.sellerId)!;
                    const disc = bulkDiscount(l.price, c.qty, l.bulk);
                    return (
                      <li key={c.productId} className="flex gap-3 p-4">
                        <img src={p.image} alt="" className="size-20 shrink-0 rounded-2xl object-cover" width={80} height={80} />
                        <div className="min-w-0 flex-1">
                          <p className="font-display font-bold leading-snug">{tb(p.name)}</p>
                          <p className="text-sm text-muted-foreground">
                            {formatINR(l.price)} {t("each")} · {tb(p.pack)}
                          </p>
                          {disc > 0 && <p className="text-sm font-bold text-success">{t("bulkSaving")}: − {formatINR(disc)}</p>}
                          <div className="mt-2 flex items-center gap-2">
                            <Button size="icon-touch" variant="soft" aria-label={t("decrease")} onClick={() => setCartQty(c.productId, c.sellerId, c.qty - 1)} disabled={c.qty <= 1}>
                              <Minus />
                            </Button>
                            <input
                              aria-label={t("quantity")}
                              inputMode="numeric"
                              value={c.qty}
                              onChange={(e) => setCartQty(c.productId, c.sellerId, Number(e.target.value.replace(/\D/g, "")) || 1)}
                              className="h-12 w-16 rounded-xl border-2 border-input bg-card text-center text-lg font-bold"
                            />
                            <Button size="icon-touch" variant="soft" aria-label={t("increase")} onClick={() => setCartQty(c.productId, c.sellerId, c.qty + 1)}>
                              <Plus />
                            </Button>
                            <Button size="icon-touch" variant="ghost" className="ml-auto text-destructive" aria-label={t("remove")} onClick={() => removeFromCart(c.productId, c.sellerId)}>
                              <Trash2 />
                            </Button>
                          </div>
                        </div>
                        <p className="shrink-0 font-display text-lg font-extrabold">{formatINR(round2(l.price * c.qty - disc))}</p>
                      </li>
                    );
                  })}
                </ul>
                <div className="space-y-1 border-t border-border bg-muted px-4 py-3 text-base">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t("subtotal")}</span>
                    <span className="font-semibold">{formatINR(tot.subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t("delivery")}</span>
                    <span className={cn("font-semibold", tot.fee === 0 && "text-success")}>{tot.fee === 0 ? t("free") : formatINR(tot.fee)}</span>
                  </div>
                </div>
              </section>
            );
          })}
        </div>

        <form
          className="h-fit space-y-4 rounded-3xl bg-card p-4 shadow-card md:p-6 lg:sticky lg:top-20"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <h2 className="font-display text-2xl font-extrabold">{t("checkout")}</h2>
          <VoiceInput id="name" label={t("farmerName")} value={details.farmerName} onChange={set("farmerName")} sample={tb({ en: "Ramesh Naidu", te: "రమేష్ నాయుడు" })} icon={<User />} maxLength={60} />
          <VoiceInput id="phone" kind="tel" label={t("mobile")} value={details.phone} onChange={set("phone")} sample="9876543210" icon={<Phone />} maxLength={10} />
          <VoiceInput id="village" label={t("village")} value={details.village} onChange={set("village")} sample={tb({ en: "Kollur, near Ramalayam", te: "కొల్లూరు, రామాలయం దగ్గర" })} icon={<Home />} maxLength={80} />
          <div className="grid gap-4 sm:grid-cols-2">
            <VoiceInput id="mandal" label={t("mandal")} value={details.mandal} onChange={set("mandal")} sample={tb({ en: "Tenali", te: "తెనాలి" })} icon={<MapPin />} maxLength={40} />
            <VoiceInput id="pincode" kind="number" label={t("pincode")} value={details.pincode} onChange={set("pincode")} sample="522324" icon={<Hash />} maxLength={6} />
          </div>
          <VoiceInput id="instructions" label={t("instructions")} value={details.instructions} onChange={set("instructions")} sample={tb({ en: "Call before arriving", te: "వచ్చే ముందు కాల్ చేయండి" })} icon={<Truck />} maxLength={120} />

          <fieldset>
            <legend className="mb-2 text-base font-semibold">{t("payment")}</legend>
            <div className="grid gap-2">
              {payments.map((p) => {
                const Icon = p.icon;
                const active = details.payment === p.id;
                return (
                  <label
                    key={p.id}
                    className={cn(
                      "flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl border-2 px-4 py-2 transition-colors",
                      active ? "border-primary bg-primary-soft" : "border-border bg-card hover:border-primary",
                    )}
                  >
                    <input type="radio" name="payment" value={p.id} checked={active} onChange={() => set("payment")(p.id)} className="size-5 accent-primary" />
                    <Icon className="size-6 text-primary" />
                    <span className="font-semibold">{t(p.label)}</span>
                  </label>
                );
              })}
            </div>
            {details.payment === "pickup" && <p className="mt-2 text-sm font-semibold text-success">{t("pickupNote")}</p>}
          </fieldset>

          {showError && !isCheckoutValid(details) && (
            <p role="alert" className="rounded-2xl bg-destructive-soft p-3 font-semibold text-destructive">
              {t("fillRequired")}
            </p>
          )}

          <div className="flex items-end justify-between border-t border-border pt-3">
            <span className="font-display text-lg font-bold">{t("grandTotal")}</span>
            <span className="font-display text-3xl font-extrabold text-primary">{formatINR(grand)}</span>
          </div>
          <Button type="submit" variant="gold" size="xl" className="w-full" disabled={!hydrated}>
            <IndianRupee /> {t("placeOrder")}
          </Button>
        </form>
      </div>
    </div>
  );
}

function OrderSuccess({ orders }: { orders: Order[] }) {
  const { t, tb } = useApp();
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="rounded-3xl bg-field p-6 text-center text-primary-foreground shadow-lift">
        <CheckCircle2 className="mx-auto size-16 text-accent" />
        <h1 className="mt-2 font-display text-3xl font-extrabold">{t("orderPlaced")}</h1>
      </div>
      <div className="mt-5 space-y-4">
        {orders.map((o) => {
          const seller = getSeller(o.sellerId)!;
          const text = receiptText(o, t, tb);
          return (
            <article key={o.id} className="rounded-3xl bg-card p-5 shadow-card">
              <p className="text-sm text-muted-foreground">{t("orderId")}</p>
              <p className="font-display text-3xl font-extrabold text-primary">{o.id}</p>
              <p className="mt-1 font-semibold">{tb(seller.name)}</p>
              <ul className="mt-3 space-y-1 text-base">
                {o.items.map((i) => (
                  <li key={i.productId} className="flex justify-between gap-2">
                    <span>
                      {tb(getProduct(i.productId)!.name)} × {i.qty}
                    </span>
                    <span className="font-semibold">{formatINR(i.unitPrice * i.qty - i.discount)}</span>
                  </li>
                ))}
                <li className="flex justify-between gap-2 text-muted-foreground">
                  <span>{t("delivery")}</span>
                  <span>{o.deliveryFee === 0 ? t("free") : formatINR(o.deliveryFee)}</span>
                </li>
              </ul>
              <div className="mt-2 flex justify-between border-t border-border pt-2 font-display text-xl font-extrabold">
                <span>{t("total")}</span>
                <span className="text-primary">{formatINR(o.total)}</span>
              </div>
              <div className="mt-4 grid gap-2 sm:grid-cols-3">
                <Button size="touch" asChild>
                  <Link to="/track" search={{ id: o.id }}>
                    <Truck /> {t("trackThis")}
                  </Link>
                </Button>
                <Button size="touch" variant="soft" onClick={() => downloadReceipt(o, text)}>
                  <Download /> {t("downloadReceipt")}
                </Button>
                <Button size="touch" variant="soft" asChild>
                  <a href={whatsappUrl(text)} target="_blank" rel="noreferrer">
                    <MessageCircle /> {t("shareReceipt")}
                  </a>
                </Button>
              </div>
            </article>
          );
        })}
      </div>
      <Button variant="outline" size="touch" className="mt-5" asChild>
        <Link to="/compare" search={{}}>
          {t("continueShopping")}
        </Link>
      </Button>
    </div>
  );
}
