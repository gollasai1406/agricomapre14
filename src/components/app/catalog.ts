import { getProduct, getSeller, listingsForProduct, type Listing } from "@/lib/data";
import type { CompareKey } from "@/lib/store";

export function bestListing(productId: string): Listing {
  return [...listingsForProduct(productId)].sort((a, b) => a.price - b.price)[0]!;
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
