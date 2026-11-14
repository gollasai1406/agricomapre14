import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AlertTriangle, ArrowRight, BadgeCheck, Leaf, Lightbulb, Loader2, MapPin, Navigation, Phone, RotateCcw, ShoppingCart, Sparkles, Sprout, Store } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { VoiceInput } from "@/components/app/VoiceInput";
import { SpeakButton } from "@/components/app/SpeakButton";
import { mapsUrl } from "@/components/app/catalog";
import { getCropAdvice } from "@/lib/advisor.functions";
import { suggestionCost, type Advice, type CropStage } from "@/lib/advisor";
import { getListing, getProduct, getSeller } from "@/lib/data";
import { formatINR } from "@/lib/pricing";
import { useApp } from "@/lib/app-context";
import type { TKey } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/advisor")({
  head: () => ({
    meta: [
      { title: "AI Crop Advisor – AgriCompare" },
      { name: "description", content: "Describe your crop, village and problem in Telugu or English and get AI suggestions for the right seeds, fertilizers and pesticides from nearby registered sellers." },
      { property: "og:title", content: "AI Crop Advisor – AgriCompare" },
      { property: "og:description", content: "Tell us your crop and problem; get product and nearby seller suggestions instantly." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdvisorPage,
});

const stages: { id: Exclude<CropStage, "">; label: TKey }[] = [
  { id: "sowing", label: "stageSowing" },
  { id: "growing", label: "stageGrowing" },
  { id: "flowering", label: "stageFlowering" },
  { id: "pest", label: "stagePest" },
  { id: "harvest", label: "stageHarvest" },
];

const cropChips = [
  { en: "Paddy", te: "వరి" },
  { en: "Cotton", te: "పత్తి" },
  { en: "Chilli", te: "మిర్చి" },
  { en: "Maize", te: "మొక్కజొన్న" },
  { en: "Vegetables", te: "కూరగాయలు" },
];

function AdvisorPage() {
  const { t, tb, lang } = useApp();
  const askFn = useServerFn(getCropAdvice);
  const [crop, setCrop] = useState("");
  const [location, setLocation] = useState("");
  const [stage, setStage] = useState<CropStage>("");
  const [acres, setAcres] = useState("");
  const [needs, setNeeds] = useState("");
  const [result, setResult] = useState<{ advice: Advice; lang: "en" | "te" } | null>(null);
  const [error, setError] = useState<TKey | null>(null);

  const ask = useMutation({
    mutationFn: () =>
      askFn({ data: { crop, location, stage, acres: acres ? Number(acres) : null, needs, lang } }),
    onSuccess: (res) => {
      if (res.ok) {
        setResult({ advice: res.advice, lang });
        setError(null);
        requestAnimationFrame(() => document.getElementById("advice")?.scrollIntoView({ behavior: "smooth", block: "start" }));
      } else {
        setError(res.error === "busy" ? "advisorErrBusy" : res.error === "credits" ? "advisorErrCredits" : res.error === "invalid" ? "advisorNeedInput" : "advisorErrFailed");
      }
    },
    onError: () => setError("advisorErrFailed"),
  });

  const submit = () => {
    if (ask.isPending) return;
    if (!crop.trim() && !needs.trim()) {
      setError("advisorNeedInput");
      return;
    }
    setError(null);
    ask.mutate();
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <div className="flex items-start gap-3">
        <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-gold text-accent-foreground shadow-gold">
          <Sparkles className="size-7" />
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-3xl font-extrabold text-primary">{t("advisorTitle")}</h1>
          <p className="text-lg text-muted-foreground">{t("advisorSub")}</p>
        </div>
        <SpeakButton text={`${t("advisorTitle")}. ${t("advisorSub")}`} />
      </div>

      <form
        className="mt-6 space-y-5 rounded-3xl bg-card p-4 shadow-card md:p-6"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <div>
          <VoiceInput id="crop" label={t("yourCrop")} value={crop} onChange={setCrop} placeholder={t("cropPlaceholder")} sample={tb({ en: "Paddy", te: "వరి" })} icon={<Sprout />} maxLength={80} />
          <div className="mt-2 flex flex-wrap gap-2">
            {cropChips.map((c) => (
              <button
                key={c.en}
                type="button"
                onClick={() => setCrop(tb(c))}
                aria-pressed={crop === tb(c)}
                className={cn(
                  "h-10 rounded-full border-2 px-4 text-sm font-semibold transition-colors",
                  crop === tb(c) ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary",
                )}
              >
                {tb(c)}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-[1fr_200px]">
          <VoiceInput
            id="location"
            label={t("yourLocation")}
            value={location}
            onChange={setLocation}
            placeholder={t("locationPlaceholder")}
            sample={tb({ en: "Kollur, Tenali 522324", te: "కొల్లూరు, తెనాలి 522324" })}
            icon={<MapPin />}
            maxLength={120}
          />
          <VoiceInput id="acres" kind="number" label={t("landAcres")} value={acres} onChange={setAcres} placeholder="3" sample="3" maxLength={4} />
        </div>

        <fieldset>
          <legend className="mb-1.5 text-base font-semibold">{t("cropStage")}</legend>
          <div className="flex flex-wrap gap-2">
            {stages.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStage(stage === s.id ? "" : s.id)}
                aria-pressed={stage === s.id}
                className={cn(
                  "h-11 rounded-xl px-4 text-sm font-semibold transition-colors",
                  stage === s.id ? "bg-accent text-accent-foreground shadow-gold" : "bg-secondary text-secondary-foreground",
                )}
              >
                {t(s.label)}
              </button>
            ))}
          </div>
        </fieldset>

        <VoiceInput
          id="needs"
          multiline
          label={t("yourNeeds")}
          value={needs}
          onChange={setNeeds}
          placeholder={t("needsPlaceholder")}
          sample={tb({ en: "Leaves turning yellow, need fertilizer for 3 acres", te: "ఆకులు పసుపు రంగుకు మారుతున్నాయి, 3 ఎకరాలకు ఎరువు కావాలి" })}
          maxLength={600}
        />

        {error && (
          <p role="alert" className="flex items-start gap-2 rounded-2xl bg-destructive-soft p-3 font-semibold text-destructive">
            <AlertTriangle className="mt-0.5 size-5 shrink-0" /> {t(error)}
          </p>
        )}

        <Button type="submit" variant="gold" size="xl" className="w-full" disabled={ask.isPending}>
          {ask.isPending ? <Loader2 className="animate-spin" /> : <Sparkles />} {t("getAdvice")}
        </Button>
      </form>

      {ask.isPending && <ThinkingCard />}
      {!ask.isPending && result && (
        <AdviceView
          advice={result.advice}
          onReset={() => {
            setResult(null);
            setNeeds("");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
      )}
    </div>
  );
}

function ThinkingCard() {
  const { t } = useApp();
  return (
    <div className="mt-6 rounded-3xl bg-primary-soft p-5" role="status" aria-live="polite">
      <div className="flex items-center gap-3">
        <Loader2 className="size-7 animate-spin text-primary" />
        <div>
          <p className="font-display text-lg font-bold text-primary">{t("thinking")}</p>
          <p className="text-sm text-muted-foreground">{t("thinkingSub")}</p>
        </div>
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {[0, 1].map((i) => (
          <div key={i} className="h-32 animate-pulse rounded-2xl bg-card/70" />
        ))}
      </div>
    </div>
  );
}

function AdviceView({ advice, onReset }: { advice: Advice; onReset: () => void }) {
  const { t, tb, addToCart } = useApp();
  const readout = [advice.summary, ...advice.products.map((p) => `${tb(getProduct(p.productId)!.name)}: ${p.reason}`), ...advice.tips].join(". ");
  const total = advice.products.reduce((s, p) => s + suggestionCost(p), 0);

  return (
    <section id="advice" className="mt-6 scroll-mt-20 space-y-6">
      <div className="rounded-3xl bg-field p-5 text-primary-foreground shadow-lift">
        <div className="flex items-start gap-3">
          <Sparkles className="mt-1 size-6 shrink-0 text-accent" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold uppercase tracking-wide opacity-80">{t("aiSuggestion")}</p>
            <p className="mt-1 text-lg font-medium leading-relaxed">{advice.summary}</p>
          </div>
          <SpeakButton text={readout} className="bg-card text-primary" />
        </div>
      </div>

      {advice.products.length > 0 && (
        <div>
          <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
            <h2 className="font-display text-2xl font-extrabold">{t("suggestedProducts")}</h2>
            <Button
              size="touch"
              onClick={() => {
                advice.products.forEach((p) => addToCart({ productId: p.productId, sellerId: p.sellerId, qty: p.qty }));
                toast.success(`${t("added")} · ${advice.products.length} ${t("items")}`);
              }}
            >
              <ShoppingCart /> {t("addAllToCart")} · {formatINR(total)}
            </Button>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {advice.products.map((s) => {
              const p = getProduct(s.productId)!;
              const seller = getSeller(s.sellerId)!;
              const listing = getListing(s.productId, s.sellerId)!;
              return (
                <article key={s.productId} className="flex flex-col rounded-3xl border border-border bg-card p-4 shadow-card">
                  <div className="flex items-start gap-3">
                    <img src={p.image} alt="" className="size-20 shrink-0 rounded-2xl bg-muted object-cover" width={80} height={80} loading="lazy" />
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-lg font-bold leading-snug">{tb(p.name)}</h3>
                      <p className="text-sm text-muted-foreground">{tb(p.pack)}</p>
                      <p className="mt-1 font-extrabold text-primary">
                        {formatINR(listing.price)} <span className="text-sm font-semibold text-muted-foreground">· {tb(seller.name)}</span>
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 text-base">{s.reason}</p>
                  {s.howToUse && (
                    <p className="mt-2 flex gap-2 rounded-2xl bg-primary-soft p-3 text-sm">
                      <Leaf className="mt-0.5 size-4 shrink-0 text-primary" />
                      <span>
                        <span className="font-bold text-primary">{t("howToUse")}: </span>
                        {s.howToUse}
                      </span>
                    </p>
                  )}
                  <div className="mt-3 flex items-center justify-between rounded-2xl bg-muted px-3 py-2 text-sm">
                    <span>
                      {t("suggestedQty")}: <b>{s.qty} × {tb(p.unit)}</b>
                    </span>
                    <span>
                      {t("estCost")}: <b className="text-primary">{formatINR(suggestionCost(s))}</b>
                    </span>
                  </div>
                  <div className="mt-auto grid grid-cols-2 gap-2 pt-3">
                    <Button variant="soft" size="touch" asChild>
                      <Link to="/product/$productId" params={{ productId: p.id }}>
                        {t("compareSellers")}
                      </Link>
                    </Button>
                    <Button
                      variant="gold"
                      size="touch"
                      onClick={() => {
                        addToCart({ productId: p.id, sellerId: seller.id, qty: s.qty });
                        toast.success(`${t("added")} · ${tb(p.name)} × ${s.qty}`);
                      }}
                    >
                      <ShoppingCart /> {t("addToCart")}
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {advice.sellers.length > 0 && (
        <div>
          <h2 className="mb-3 font-display text-2xl font-extrabold">{t("suggestedSellers")}</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {advice.sellers.map((s) => {
              const seller = getSeller(s.sellerId)!;
              const addr = `${tb(seller.street)}, ${tb(seller.mandal)}, ${tb(seller.district)} ${seller.pincode}`;
              return (
                <article key={s.sellerId} className="rounded-3xl border-2 border-primary-soft bg-card p-4 shadow-card">
                  <div className="flex items-start gap-3">
                    <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
                      <Store className="size-6" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-lg font-bold leading-snug">{tb(seller.name)}</h3>
                      <p className="inline-flex items-center gap-1 text-xs font-bold text-success">
                        <BadgeCheck className="size-4" /> {t("verified")}
                      </p>
                    </div>
                  </div>
                  <p className="mt-2 flex gap-2 text-sm">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-primary" /> {addr}
                  </p>
                  {s.reason && <p className="mt-2 text-base">{s.reason}</p>}
                  <div className="mt-3 grid grid-cols-2 gap-2">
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
                </article>
              );
            })}
          </div>
          <Link to="/sellers" className="mt-3 inline-flex items-center gap-1 font-bold text-primary">
            {t("viewSellers")} <ArrowRight className="size-4" />
          </Link>
        </div>
      )}

      {advice.tips.length > 0 && (
        <div className="rounded-3xl bg-accent-soft p-5">
          <h2 className="mb-2 flex items-center gap-2 font-display text-xl font-extrabold">
            <Lightbulb className="size-6 text-accent-foreground" /> {t("farmingTips")}
          </h2>
          <ul className="space-y-2">
            {advice.tips.map((tip) => (
              <li key={tip} className="flex gap-2 text-base">
                <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent-foreground" />
                {tip}
              </li>
            ))}
          </ul>
        </div>
      )}

      {advice.notInCatalog && (
        <p className="rounded-2xl border-2 border-dashed border-border p-4 text-base">
          <b>{t("notInCatalog")}:</b> {advice.notInCatalog}
        </p>
      )}

      <p className="flex gap-2 text-sm text-muted-foreground">
        <AlertTriangle className="mt-0.5 size-4 shrink-0" /> {t("advisorDisclaimer")}
      </p>

      <Button variant="outline" size="touch" onClick={onReset}>
        <RotateCcw /> {t("askAgain")}
      </Button>
    </section>
  );
}
