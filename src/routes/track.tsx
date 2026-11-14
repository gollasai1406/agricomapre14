import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Check, Download, Home, MessageCircle, Package, PackageCheck, Phone, Search, Store, Tractor, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { VoiceInput } from "@/components/app/VoiceInput";
import { SpeakButton } from "@/components/app/SpeakButton";
import { downloadReceipt, paymentLabel, receiptText, whatsappUrl } from "@/components/app/receipt";
import { getProduct, getSeller, type Order } from "@/lib/data";
import { formatINR, ORDER_STAGE_MINUTES, orderStage } from "@/lib/pricing";
import { useApp } from "@/lib/app-context";
import { cn } from "@/lib/utils";

type TrackSearch = { id?: string | undefined };

export const Route = createFileRoute("/track")({
  validateSearch: (search: Record<string, unknown>): TrackSearch => ({
    id: typeof search["id"] === "string" && search["id"] ? search["id"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Track Your Order – AgriCompare" },
      { name: "description", content: "Track your fertilizer, seed or pesticide order by order ID or phone number: confirmed, packed, out for village delivery and delivered." },
      { property: "og:title", content: "Track Your Order – AgriCompare" },
      { property: "og:description", content: "Live 4-step order tracking with delivery partner details and receipt." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TrackPage,
});

const stageIcons = [Check, PackageCheck, Tractor, Home];

function TrackPage() {
  const { t, tb, orders, hydrated } = useApp();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const [q, setQ] = useState(search.id ?? "");
  const [query, setQuery] = useState(search.id ?? "");
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    setQ(search.id ?? "");
    setQuery(search.id ?? "");
  }, [search.id]);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(id);
  }, []);

  const found = useMemo(() => {
    const needle = query.trim().toUpperCase();
    if (!needle) return null;
    const digits = needle.replace(/\D/g, "");
    return orders.filter((o) => o.id.toUpperCase() === needle || o.id.toUpperCase() === `AC-${digits}` || (digits.length >= 10 && o.phone.endsWith(digits.slice(-10))));
  }, [orders, query]);

  const recent = orders.filter((o) => orderStage(o, now) < 3).slice(0, 6);
  const go = () => {
    setQuery(q);
    navigate({ to: "/track", search: { id: q.trim() || undefined }, replace: true });
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <h1 className="font-display text-3xl font-extrabold text-primary">{t("trackTitle")}</h1>
      <form
        className="mt-4 flex flex-col gap-2 sm:flex-row"
        onSubmit={(e) => {
          e.preventDefault();
          go();
        }}
      >
        <VoiceInput value={q} onChange={setQ} placeholder={t("trackPlaceholder")} sample="AC-24581" icon={<Search />} onSubmit={go} />
        <Button type="submit" size="xl" className="h-14">
          {t("find")}
        </Button>
      </form>

      {hydrated && found && found.length === 0 && <p className="mt-4 rounded-2xl bg-destructive-soft p-4 font-semibold text-destructive">{t("notFound")}</p>}

      {hydrated && found && found.length > 0 && (
        <div className="mt-5 space-y-5">
          {found.map((o) => (
            <OrderTracker key={o.id} order={o} now={now} />
          ))}
        </div>
      )}

      {hydrated && !found && (
        <section className="mt-6">
          <h2 className="mb-3 font-display text-xl font-extrabold">{t("myOrders")}</h2>
          <div className="grid gap-2 md:grid-cols-2">
            {recent.map((o) => (
              <Link key={o.id} to="/track" search={{ id: o.id }} className="flex items-center gap-3 rounded-2xl bg-card p-3 shadow-card">
                <span className="grid size-12 place-items-center rounded-xl bg-primary text-primary-foreground">
                  <Truck className="size-6" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-bold">
                    {o.id} {o.sample && <span className="text-xs font-semibold text-muted-foreground">· {t("sampleOrder")}</span>}
                  </span>
                  <span className="block truncate text-sm text-muted-foreground">
                    {tb(getSeller(o.sellerId)!.name)} · {t(`stage${orderStage(o, now)}` as "stage0")}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function OrderTracker({ order, now }: { order: Order; now: number }) {
  const { t, tb } = useApp();
  const seller = getSeller(order.sellerId)!;
  const stage = orderStage(order, now);
  const text = receiptText(order, t, tb);
  const eta = order.eta ? tb(order.eta) : stage >= 3 ? t("stage3") : new Date(order.createdAt + ORDER_STAGE_MINUTES[3] * 60000).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });

  return (
    <article className="overflow-hidden rounded-3xl bg-card shadow-card">
      <div className="flex flex-wrap items-center gap-3 bg-primary px-5 py-4 text-primary-foreground">
        <div className="min-w-0 flex-1">
          <p className="text-sm opacity-80">{t("orderId")}</p>
          <p className="font-display text-2xl font-extrabold">{order.id}</p>
        </div>
        <div className="text-right">
          <p className="text-sm opacity-80">{t("eta")}</p>
          <p className="font-display text-lg font-bold text-accent">{eta}</p>
        </div>
        <SpeakButton text={`${t("orderId")} ${order.id}. ${t(`stage${stage}` as "stage0")}. ${t("eta")}: ${eta}`} className="bg-card text-primary" />
      </div>

      <ol className="grid grid-cols-4 gap-1 px-3 py-5 md:px-6">
        {[0, 1, 2, 3].map((i) => {
          const Icon = stageIcons[i]!;
          const done = i <= stage;
          return (
            <li key={i} className="relative flex flex-col items-center text-center">
              {i > 0 && <span className={cn("absolute right-1/2 top-6 h-1 w-full -translate-y-1/2", i <= stage ? "bg-primary" : "bg-border")} aria-hidden />}
              <span
                className={cn(
                  "relative grid size-12 place-items-center rounded-full border-4",
                  done ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground",
                  i === stage && i < 3 && "ring-4 ring-accent",
                )}
              >
                <Icon className="size-5" />
              </span>
              <span className={cn("mt-2 text-xs font-semibold leading-tight md:text-sm", done ? "text-foreground" : "text-muted-foreground")}>{t(`stage${i}` as "stage0")}</span>
            </li>
          );
        })}
      </ol>

      <div className="grid gap-4 border-t border-border p-5 md:grid-cols-2">
        <div className="space-y-3">
          <p className="text-sm font-bold uppercase tracking-wide text-muted-foreground">{t("route")}</p>
          <p className="flex gap-2">
            <Store className="mt-1 size-5 shrink-0 text-primary" />
            <span>
              <span className="block text-sm text-muted-foreground">{t("shopOrigin")}</span>
              <b>{tb(seller.name)}</b>, {tb(seller.mandal)} {seller.pincode}
            </span>
          </p>
          <p className="flex gap-2">
            <Home className="mt-1 size-5 shrink-0 text-primary" />
            <span>
              <span className="block text-sm text-muted-foreground">{t("deliverTo")}</span>
              <b>{order.farmerName}</b>, {order.village}, {order.mandal} {order.pincode}
              {order.instructions && <span className="block text-sm text-muted-foreground">{order.instructions}</span>}
            </span>
          </p>
          {order.payment !== "pickup" && (
            <div className="rounded-2xl bg-accent-soft p-3">
              <p className="text-sm font-bold">{t("driver")}</p>
              <p className="font-display text-lg font-bold">{order.driver.name}</p>
              <p className="text-sm text-muted-foreground">{order.driver.vehicle}</p>
              <Button size="touch" className="mt-2 w-full" asChild>
                <a href={`tel:${order.driver.phone}`}>
                  <Phone /> {t("callDriver")}
                </a>
              </Button>
            </div>
          )}
        </div>
        <div className="rounded-2xl bg-muted p-4">
          <p className="mb-2 flex items-center gap-2 font-bold">
            <Package className="size-5" /> {t("items")}
          </p>
          <ul className="space-y-1">
            {order.items.map((i) => (
              <li key={i.productId} className="flex justify-between gap-2">
                <span>
                  {tb(getProduct(i.productId)!.name)} × {i.qty}
                </span>
                <span className="font-semibold">{formatINR(i.unitPrice * i.qty - i.discount)}</span>
              </li>
            ))}
            <li className="flex justify-between gap-2 text-muted-foreground">
              <span>{t("delivery")}</span>
              <span>{order.deliveryFee === 0 ? t("free") : formatINR(order.deliveryFee)}</span>
            </li>
          </ul>
          <div className="mt-2 flex justify-between border-t border-border pt-2 font-display text-xl font-extrabold">
            <span>{t("total")}</span>
            <span className="text-primary">{formatINR(order.total)}</span>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("paidVia")}: {t(paymentLabel[order.payment])}
          </p>
          <div className="mt-3 grid gap-2">
            <Button size="touch" variant="soft" onClick={() => downloadReceipt(order, text)}>
              <Download /> {t("downloadReceipt")}
            </Button>
            <Button size="touch" variant="soft" asChild>
              <a href={whatsappUrl(text)} target="_blank" rel="noreferrer">
                <MessageCircle /> {t("shareReceipt")}
              </a>
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}
