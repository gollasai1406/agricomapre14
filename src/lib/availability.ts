import { listingsForProduct, type Listing } from "./data";

/** A listing with this many units or fewer counts as "low stock". */
export const LOW_STOCK = 30;

export type Availability = "in" | "low" | "out";

export function availabilityOf(stock: number): Availability {
  if (!Number.isFinite(stock) || stock <= 0) return "out";
  if (stock <= LOW_STOCK) return "low";
  return "in";
}

export function isAvailable(listing: Pick<Listing, "stock">) {
  return listing.stock > 0;
}

/** Sellers that can actually sell this product right now. */
export function inStockListings(productId: string): Listing[] {
  return listingsForProduct(productId).filter(isAvailable);
}

/** How many of the product's sellers have stock, and the overall status. */
export function productAvailability(productId: string) {
  const all = listingsForProduct(productId);
  const inStock = all.filter(isAvailable);
  const units = inStock.reduce((s, l) => s + l.stock, 0);
  const status: Availability = inStock.length === 0 ? "out" : inStock.every((l) => availabilityOf(l.stock) === "low") ? "low" : "in";
  return { total: all.length, available: inStock.length, units, status };
}

/** Clamp a wanted quantity to what the seller has: 0 when out of stock, else 1..stock. */
export function clampToStock(qty: number, stock: number) {
  if (stock <= 0) return 0;
  return Math.min(stock, Math.max(1, Math.floor(qty) || 1));
}
