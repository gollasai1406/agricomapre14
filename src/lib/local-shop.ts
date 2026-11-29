import type { Shop, ShopInput, ShopProduct, ShopWithProducts } from "./cloud";

export const LOCAL_SHOPS_KEY = "agricompare-local-shops-v1";

type LocalShopRecord = ShopWithProducts;

function readAllRaw(): LocalShopRecord[] {
  try {
    if (typeof window === "undefined") return [];
    const raw = window.localStorage.getItem(LOCAL_SHOPS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as LocalShopRecord[]) : [];
  } catch {
    return [];
  }
}

function writeAllRaw(records: LocalShopRecord[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(LOCAL_SHOPS_KEY, JSON.stringify(records));
}

export function readAllLocalShops(): ShopWithProducts[] {
  return readAllRaw().filter((s) => s && typeof s.id === "string" && typeof s.name === "string");
}

export function readLocalShop(ownerId: string): ShopWithProducts | null {
  return readAllLocalShops().find((s) => s.owner_id === ownerId) ?? null;
}

export function saveLocalShop(ownerId: string, input: ShopInput): ShopWithProducts {
  const now = new Date().toISOString();
  const all = readAllLocalShops();
  const idx = all.findIndex((s) => s.owner_id === ownerId);
  const existing = idx >= 0 ? all[idx] : undefined;
  const base: Shop = {
    id: existing?.id ?? `local-shop-${ownerId}`,
    owner_id: ownerId,
    created_at: existing?.created_at ?? now,
    updated_at: now,
    name: input.name,
    owner_name: input.owner_name,
    phone: input.phone,
    license: input.license ?? "",
    street: input.street ?? "",
    village: input.village,
    mandal: input.mandal,
    district: input.district,
    state: input.state,
    pincode: input.pincode,
    hours: input.hours ?? "",
    delivery_km: input.delivery_km ?? 0,
    description: input.description ?? "",
  };
  const record: ShopWithProducts = { ...base, shop_products: existing?.shop_products ?? [] };
  if (idx >= 0) all[idx] = record;
  else all.unshift(record);
  writeAllRaw(all);
  return record;
}

export function upsertLocalShopProduct(ownerId: string, productId: string, price: number, stock: number): ShopProduct[] {
  const now = new Date().toISOString();
  const all = readAllLocalShops();
  const idx = all.findIndex((s) => s.owner_id === ownerId);
  if (idx < 0) return [];
  const shop = all[idx]!;
  const items = [...shop.shop_products];
  const pIdx = items.findIndex((p) => p.product_id === productId);
  const row: ShopProduct = {
    id: pIdx >= 0 ? items[pIdx]!.id : `local-sp-${shop.id}-${productId}`,
    shop_id: shop.id,
    product_id: productId,
    price,
    stock,
    updated_at: now,
  };
  if (pIdx >= 0) items[pIdx] = row;
  else items.unshift(row);
  all[idx] = { ...shop, updated_at: now, shop_products: items };
  writeAllRaw(all);
  return items;
}

export function deleteLocalShopProduct(ownerId: string, productRowId: string): ShopProduct[] {
  const all = readAllLocalShops();
  const idx = all.findIndex((s) => s.owner_id === ownerId);
  if (idx < 0) return [];
  const shop = all[idx]!;
  const items = shop.shop_products.filter((p) => p.id !== productRowId);
  all[idx] = { ...shop, updated_at: new Date().toISOString(), shop_products: items };
  writeAllRaw(all);
  return items;
}

/** Combine Lovable Cloud shops with any browser-local demo/guest shops, avoiding duplicates by id. */
export function mergePublicShops(cloudShops: ShopWithProducts[], localShops: ShopWithProducts[]): ShopWithProducts[] {
  const seen = new Set(cloudShops.map((s) => s.id));
  return [...cloudShops, ...localShops.filter((s) => !seen.has(s.id))];
}