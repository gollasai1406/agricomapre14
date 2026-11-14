import { z } from "zod";
import { getListing, getProduct, getSeller, listings, listingsForProduct, products, sellers, todaysOffers, type Lang, type Seller } from "./data";
import { bulkDiscount, deliveryFeeFor } from "./pricing";

/** What the farmer tells the advisor. */
export const adviceRequestSchema = z
  .object({
    crop: z.string().trim().max(80).default(""),
    location: z.string().trim().max(120).default(""),
    stage: z.enum(["sowing", "growing", "flowering", "pest", "harvest", ""]).default(""),
    acres: z.number().min(0).max(1000).nullable().default(null),
    needs: z.string().trim().max(600).default(""),
    lang: z.enum(["en", "te"]),
  })
  .refine((d) => d.crop.length > 0 || d.needs.length > 0, { message: "crop_or_needs_required" });

export type AdviceRequest = z.infer<typeof adviceRequestSchema>;
export type CropStage = AdviceRequest["stage"];

export type ProductSuggestion = {
  productId: string;
  sellerId: string;
  qty: number;
  reason: string;
  howToUse: string;
};

export type SellerSuggestion = { sellerId: string; reason: string };

export type Advice = {
  summary: string;
  products: ProductSuggestion[];
  sellers: SellerSuggestion[];
  tips: string[];
  notInCatalog: string;
};

export type AdviceResult = { ok: true; advice: Advice } | { ok: false; error: "invalid" | "busy" | "credits" | "failed" };

export const MAX_PRODUCTS = 4;
export const MAX_SELLERS = 3;

/** Raw shape the model must return (strict JSON schema below). */
export type RawAdvice = {
  summary: string;
  products: { productId: string; reason: string; howToUse: string; quantity: number }[];
  sellers: { sellerId: string; reason: string }[];
  tips: string[];
  notInCatalog: string;
};

export function adviceJsonSchema() {
  return {
    type: "object",
    additionalProperties: false,
    required: ["summary", "products", "sellers", "tips", "notInCatalog"],
    properties: {
      summary: { type: "string", description: "2-3 short sentences addressed to the farmer." },
      products: {
        type: "array",
        description: `Up to ${MAX_PRODUCTS} catalog products, most important first.`,
        items: {
          type: "object",
          additionalProperties: false,
          required: ["productId", "reason", "howToUse", "quantity"],
          properties: {
            productId: { type: "string", enum: products.map((p) => p.id) },
            reason: { type: "string", description: "Why this fits the farmer's crop and need, 1-2 sentences." },
            howToUse: { type: "string", description: "Simple timing / dose guidance following the label." },
            quantity: { type: "integer", description: "Suggested number of packs for the farmer's land size (1 if unknown)." },
          },
        },
      },
      sellers: {
        type: "array",
        description: `Up to ${MAX_SELLERS} sellers closest to the farmer that stock the suggested products.`,
        items: {
          type: "object",
          additionalProperties: false,
          required: ["sellerId", "reason"],
          properties: {
            sellerId: { type: "string", enum: sellers.map((s) => s.id) },
            reason: { type: "string", description: "Why this seller: nearness, stock, price or offers." },
          },
        },
      },
      tips: { type: "array", items: { type: "string" }, description: "2-4 short practical farming tips." },
      notInCatalog: { type: "string", description: "Needs we cannot supply from this catalog, or empty string." },
    },
  } as const;
}

/** Guess the state from a pincode or place name, so nearby sellers can be preferred. */
export function stateOf(location: string): "Andhra Pradesh" | "Telangana" | null {
  const pin = location.match(/\b(\d{6})\b/)?.[1];
  if (pin) {
    const n = Number(pin);
    if (n >= 500000 && n <= 509999) return "Telangana";
    if (n >= 515000 && n <= 535999) return "Andhra Pradesh";
  }
  const l = location.toLowerCase();
  if (/telangana|hyderabad|warangal|hanumakonda|nalgonda|karimnagar|khammam|nizamabad|jangaon|తెలంగాణ|వరంగల్|నల్గొండ/.test(l)) return "Telangana";
  if (/andhra|guntur|tenali|vijayawada|krishna|eluru|godavari|konaseema|nellore|kurnool|ongole|ఆంధ్ర|గుంటూరు|తెనాలి/.test(l)) return "Andhra Pradesh";
  return null;
}

/** Sellers ordered by how close they likely are to the farmer's location. */
export function sellersNear(location: string): Seller[] {
  const state = stateOf(location);
  const l = location.toLowerCase();
  const pin = Number(location.match(/\b(\d{6})\b/)?.[1] ?? NaN);
  const score = (s: Seller) => {
    let v = s.distanceKm;
    if ([s.mandal.en, s.district.en, s.mandal.te, s.district.te].some((x) => x && l.includes(x.toLowerCase()))) v -= 1000;
    if (state && s.state.en === state) v -= 500;
    if (!Number.isNaN(pin)) v += Math.abs(Number(s.pincode) - pin) / 100;
    return v;
  };
  return [...sellers].sort((a, b) => score(a) - score(b));
}

/** Pick the seller to buy a product from: first preferred seller that stocks it, else the cheapest. */
export function pickSellerForProduct(productId: string, preferredSellerIds: string[]): string | null {
  const ls = listingsForProduct(productId).filter((l) => l.stock > 0);
  if (ls.length === 0) return null;
  const preferred = preferredSellerIds.find((id) => ls.some((l) => l.sellerId === id));
  if (preferred) return preferred;
  return [...ls].sort((a, b) => a.price - b.price)[0]!.sellerId;
}

/** Drop anything not in the catalog, cap list sizes and attach a buyable seller to every product. */
export function sanitizeAdvice(raw: RawAdvice, location: string): Advice {
  const seenP = new Set<string>();
  const prods = (raw.products ?? []).filter((p) => {
    if (!getProduct(p.productId) || seenP.has(p.productId)) return false;
    seenP.add(p.productId);
    return true;
  }).slice(0, MAX_PRODUCTS);

  const seenS = new Set<string>();
  let sellerList = (raw.sellers ?? []).filter((s) => {
    if (!getSeller(s.sellerId) || seenS.has(s.sellerId)) return false;
    seenS.add(s.sellerId);
    return true;
  }).slice(0, MAX_SELLERS);

  if (sellerList.length === 0) {
    sellerList = sellersNear(location)
      .filter((s) => prods.length === 0 || prods.some((p) => (getListing(p.productId, s.id)?.stock ?? 0) > 0))
      .slice(0, 2)
      .map((s) => ({ sellerId: s.id, reason: "" }));
  }
  const preferred = sellerList.map((s) => s.sellerId);
  const nearOrder = sellersNear(location).map((s) => s.id);

  const productSuggestions: ProductSuggestion[] = prods.flatMap((p) => {
    const sellerId = pickSellerForProduct(p.productId, [...preferred, ...nearOrder]);
    if (!sellerId) return [];
    const qty = Math.min(500, Math.max(1, Math.round(Number(p.quantity) || 1)));
    return [{ productId: p.productId, sellerId, qty, reason: String(p.reason ?? "").trim(), howToUse: String(p.howToUse ?? "").trim() }];
  });

  return {
    summary: String(raw.summary ?? "").trim(),
    products: productSuggestions,
    sellers: sellerList.map((s) => ({ sellerId: s.sellerId, reason: String(s.reason ?? "").trim() })),
    tips: (raw.tips ?? []).map((t) => String(t).trim()).filter(Boolean).slice(0, 4),
    notInCatalog: String(raw.notInCatalog ?? "").trim(),
  };
}

/** Compact catalog the model can choose from (ids, prices, stock, sellers, offers). */
export function catalogContext(): string {
  const prodLines = products.map((p) => {
    const ls = listingsForProduct(p.id).filter((l) => l.stock > 0);
    if (ls.length === 0) return `- ${p.id} | ${p.name.en} | ${p.category} | ${p.pack.en} | OUT OF STOCK at every seller today — do not suggest`;
    const min = Math.min(...ls.map((l) => l.price));
    const stockists = ls.map((l) => `${l.sellerId}@₹${l.price} (${l.stock} in stock)`+`${l.bulk ? ` (bulk: ${l.bulk.minQty}+ ${l.bulk.flatOff ? `₹${l.bulk.flatOff} off` : `${l.bulk.pctOff}% off`})` : ""}`).join(", ");
    return `- ${p.id} | ${p.name.en} | ${p.category} | ${p.pack.en} | MRP ₹${p.mrp} | lowest ₹${min} | ${p.description.en} | sold by: ${stockists}`;
  });
  const sellerLines = sellers.map((s) => {
    const offers = [...s.shopOffers.map((o) => o.en), ...listings.filter((l) => l.sellerId === s.id).flatMap((l) => l.offers.map((o) => `${l.productId}: ${o.en}`))];
    return `- ${s.id} | ${s.name.en} | ${s.street.en}, ${s.mandal.en} mandal, ${s.district.en} district, ${s.state.en} ${s.pincode} | ${s.distanceKm} km from Guntur | delivery ${s.deliveryTime.en}, free within ${s.freeDeliveryKm} km else ₹${deliveryFeeFor(s) || s.deliveryFee} | rating ${s.rating} | offers: ${offers.join("; ")}`;
  });
  const deals = todaysOffers.map((o) => `- ${o.title.en}: ${o.body.en}`);
  return `PRODUCTS (id | name | category | pack | MRP | lowest price | about | sellers@price):\n${prodLines.join("\n")}\n\nREGISTERED SELLERS (id | name | address | distance | delivery | rating | offers):\n${sellerLines.join("\n")}\n\nTODAY'S DEALS:\n${deals.join("\n")}`;
}

const stageText: Record<CropStage, string> = {
  sowing: "land preparation / sowing",
  growing: "vegetative growth",
  flowering: "flowering / fruiting",
  pest: "facing a pest, disease or weed problem",
  harvest: "near harvest / planning next season",
  "": "not specified",
};

export function farmerMessage(req: AdviceRequest): string {
  return [
    `Crop: ${req.crop || "not specified"}`,
    `Location: ${req.location || "not specified (assume near Guntur, Andhra Pradesh)"}`,
    `Crop stage: ${stageText[req.stage]}`,
    `Land size: ${req.acres ? `${req.acres} acres` : "not specified"}`,
    `Needs / problem in the farmer's words: ${req.needs || "general input recommendations for this crop"}`,
  ].join("\n");
}

export function advisorInstructions(lang: Lang): string {
  return [
    "You are AgriCompare's crop input advisor for small farmers in Andhra Pradesh and Telangana.",
    "Recommend ONLY products and sellers from the catalog provided, using their exact ids. Never invent products, brands, prices or sellers.",
    "Match products to the crop, stage and problem. If nothing in the catalog fits a need, say so in notInCatalog instead of forcing a product.",
    "Prefer sellers nearest to the farmer's location (same mandal/district/state, closest pincode) that stock the suggested products; mention price, delivery or offers when relevant.",
    "Size quantities for the land size using common agronomic rates per acre; use 1 when land size is unknown.",
    "Keep pesticide advice safe: follow the label dose, wear gloves and mask, and suggest confirming with the local Agriculture Extension Officer for serious problems. Prefer neem / organic options when they can work.",
    lang === "te"
      ? "Write every text field (summary, reason, howToUse, tips, notInCatalog) in simple Telugu script that a village farmer understands. Keep product ids in English."
      : "Write every text field in simple, short English that a village farmer understands.",
    "Return JSON only, matching the schema.",
  ].join("\n");
}

/** Estimated cost of buying the suggested quantity from the suggested seller (incl. bulk discount, before delivery). */
export function suggestionCost(s: ProductSuggestion): number {
  const l = getListing(s.productId, s.sellerId);
  if (!l) return 0;
  return l.price * s.qty - bulkDiscount(l.price, s.qty, l.bulk);
}
