import { getProduct, getSeller, listingsForProduct, type Listing } from "@/lib/data";
import type { CompareKey } from "@/lib/app-context";

/** Cheapest seller that has stock; falls back to the cheapest overall when nobody has stock. */
export function bestListing(productId: string): Listing {
  const all = [...listingsForProduct(productId)].sort((a, b) => a.price - b.price);
  return all.find((l) => l.stock > 0) ?? all[0]!;
}

export function compareKey(productId: string, sellerId: string): CompareKey {
  return `${productId}:${sellerId}`;
}

export function resolveCompareKey(key: CompareKey) {
  const [productId = "", sellerId = ""] = key.split(":");
  const product = getProduct(productId);
  const seller = getSeller(sellerId);
  const listing = listingsForProduct(productId).find((l) => l.sellerId === sellerId);
  if (!product || !seller || !listing) return null;
  return { product, seller, listing, key };
}

export function mapsUrl(address: string) {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`;
}
