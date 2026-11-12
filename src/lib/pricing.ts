import type { BulkRule, Listing, Order, Product, Seller } from "./data";

export function bulkDiscount(price: number, qty: number, bulk?: BulkRule): number {
  if (!bulk || qty < bulk.minQty || qty <= 0) return 0;
  if (bulk.flatOff) return bulk.flatOff;
  if (bulk.pctOff) return Math.round((price * qty * bulk.pctOff) / 100);
  return 0;
}

export function deliveryFeeFor(seller: Seller): number {
  return seller.distanceKm <= seller.freeDeliveryKm ? 0 : seller.deliveryFee;
}

export type Quote = {
  qty: number;
  base: number;
  discount: number;
  subtotal: number;
  deliveryFee: number;
  total: number;
  mrpTotal: number;
  savings: number;
  perMeasure: number;
  effectiveUnit: number;
};

/** Full price breakdown for buying `qty` packs of a product from one seller. */
export function quote(listing: Listing, product: Product, seller: Seller, qty: number): Quote {
  const q = Math.max(0, Math.floor(qty));
  const base = round2(listing.price * q);
  const discount = bulkDiscount(listing.price, q, listing.bulk);
  const subtotal = round2(base - discount);
  const deliveryFee = q > 0 ? deliveryFeeFor(seller) : 0;
  const total = round2(subtotal + deliveryFee);
  const mrpTotal = round2(product.mrp * q);
  const savings = round2(Math.max(0, mrpTotal - subtotal));
  const effectiveUnit = q > 0 ? round2(subtotal / q) : listing.price;
  const perMeasure = round2(effectiveUnit / product.measureQty);
  return { qty: q, base, discount, subtotal, deliveryFee, total, mrpTotal, savings, perMeasure, effectiveUnit };
}

export const ORDER_STAGE_MINUTES = [0, 1, 3, 8] as const;

/** Current tracking stage (0 confirmed, 1 packed, 2 dispatched, 3 delivered). */
export function orderStage(order: Pick<Order, "createdAt" | "fixedStage">, now: number): number {
  if (order.fixedStage !== undefined) return order.fixedStage;
  const mins = (now - order.createdAt) / 60000;
  let stage = 0;
  ORDER_STAGE_MINUTES.forEach((m, i) => {
    if (mins >= m) stage = i;
  });
  return stage;
}

export function round2(n: number) {
  return Math.round(n * 100) / 100;
}

export function formatINR(n: number) {
  return "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 2, minimumFractionDigits: n % 1 ? 2 : 0 });
}
