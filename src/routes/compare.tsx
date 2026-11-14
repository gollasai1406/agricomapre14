import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { IndianRupee, Search } from "lucide-react";
import { VoiceInput } from "@/components/app/VoiceInput";
import { ProductCard } from "@/components/app/ProductCard";
import { bestListing } from "@/components/app/catalog";
import { categories, getSeller, products, type Category } from "@/lib/data";
import { quote } from "@/lib/pricing";
import { useApp } from "@/lib/app-context";
import { cn } from "@/lib/utils";

type CompareSearch = { q?: string | undefined; cat?: Category | undefined };
const catIds = categories.map((c) => c.id) as string[];

export const Route = createFileRoute("/compare")({
  validateSearch: (search: Record<string, unknown>): CompareSearch => ({
    q: typeof search["q"] === "string" && search["q"] ? search["q"] : undefined,
    cat: typeof search["cat"] === "string" && catIds.includes(search["cat"]) ? (search["cat"] as Category) : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Compare Prices – AgriCompare" },
      { name: "description", content: "Search and compare seeds, fertilizers, pesticides and organic inputs by lowest price, price per kg and nearest registered seller." },
      { property: "og:title", content: "Compare Agri Input Prices – AgriCompare" },
      { property: "og:description", content: "Lowest prices, price per kg and offers for seeds, fertilizers and pesticides." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ComparePage,
});

type Sort = "lowest" | "perKg" | "nearest";

function ComparePage() {
  const search = Route.useSearch();
  const { t, tb } = useApp();
  const [q, setQ] = useState(search.q ?? "");
  const [cat, setCat] = useState<Category | "all">(search.cat ?? "all");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState<Sort>("lowest");

  useEffect(() => {
    setQ(search.q ?? "");
    setCat(search.cat ?? "all");
  }, [search.q, search.cat]);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const max = Number(maxPrice) || Infinity;
    return products
      .filter((p) => cat === "all" || p.category === cat)
      .filter((p) => {
        if (!needle) return true;
        const hay = `${p.name.en} ${p.name.te} ${p.brand} ${p.keywords}`.toLowerCase();
        return needle.split(/\s+/).some((w) => hay.includes(w));
      })
      .map((p) => {
        const l = bestListing(p.id);
        const s = getSeller(l.sellerId)!;
        return { p, l, s, q: quote(l, p, s, 1) };
      })
      .filter((x) => x.l.price <= max)
      .sort((a, b) =>
        sort === "lowest" ? a.l.price - b.l.price : sort === "perKg" ? a.q.perMeasure - b.q.perMeasure : a.s.distanceKm - b.s.distanceKm,
      );
  }, [q, cat, maxPrice, sort]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <h1 className="font-display text-3xl font-extrabold text-primary">{t("navCompare")}</h1>
      <div className="mt-4 grid gap-3 md:grid-cols-[1fr_260px]">
        <VoiceInput value={q} onChange={setQ} placeholder={t("searchPlaceholder")} sample={tb({ en: "DAP", te: "డిఏపీ" })} icon={<Search />} />
        <VoiceInput
          kind="number"
          value={maxPrice}
          onChange={setMaxPrice}
          placeholder={t("maxPrice")}
          ariaLabel={t("maxPrice")}
          sample="1000"
          icon={<IndianRupee />}
          maxLength={6}
        />
      </div>

      <div className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {(["all", ...catIds] as const).map((c) => {
          const label = c === "all" ? t("all") : tb(categories.find((x) => x.id === c)!.name);
          return (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c as Category | "all")}
              aria-pressed={cat === c}
              className={cn(
                "h-12 shrink-0 rounded-full border-2 px-5 text-base font-semibold transition-colors",
                cat === c ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary",
              )}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="font-semibold text-muted-foreground">{t("sortBy")}:</span>
        {(
          [
            ["lowest", t("sortLowest")],
            ["perKg", t("sortPerKg")],
            ["nearest", t("sortNearest")],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setSort(k)}
            aria-pressed={sort === k}
            className={cn(
              "h-11 rounded-xl px-4 text-sm font-semibold transition-colors",
              sort === k ? "bg-accent text-accent-foreground shadow-gold" : "bg-secondary text-secondary-foreground",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <p className="mt-10 rounded-3xl bg-card p-8 text-center text-lg font-semibold text-muted-foreground shadow-card">{t("noResults")}</p>
      ) : (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map(({ p }) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
