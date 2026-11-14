import { supabase } from "@/integrations/supabase/client";
import type { Json, Tables, TablesInsert, TablesUpdate } from "@/integrations/supabase/types";
import type { Order } from "./data";

export type Profile = Tables<"profiles">;
export type Shop = Tables<"shops">;
export type ShopProduct = Tables<"shop_products">;
export type ShopWithProducts = Shop & { shop_products: ShopProduct[] };
export type ShopInput = Omit<TablesInsert<"shops">, "id" | "owner_id" | "created_at" | "updated_at">;

export async function fetchProfile(userId: string): Promise<Profile> {
  const { data, error } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
  if (error) throw error;
  if (data) return data;
  const { data: created, error: insertError } = await supabase.from("profiles").insert({ id: userId }).select("*").single();
  if (insertError) throw insertError;
  return created;
}

export async function updateProfile(userId: string, patch: TablesUpdate<"profiles">) {
  const { error } = await supabase.from("profiles").update(patch).eq("id", userId);
  if (error) throw error;
}

export async function fetchOrders(userId: string): Promise<Order[]> {
  const { data, error } = await supabase.from("orders").select("payload").eq("user_id", userId).order("created_at", { ascending: false }).limit(200);
  if (error) throw error;
  return (data ?? []).map((r) => r.payload as unknown as Order).filter((o) => o && typeof o.id === "string" && Array.isArray(o.items));
}

export async function saveOrders(userId: string, orders: Order[]) {
  if (orders.length === 0) return;
  const rows = orders.map((o) => ({ user_id: userId, id: o.id, payload: o as unknown as Json, created_at: new Date(o.createdAt).toISOString() }));
  const { error } = await supabase.from("orders").upsert(rows, { onConflict: "user_id,id", ignoreDuplicates: true });
  if (error) throw error;
}

export async function fetchMyShop(userId: string): Promise<Shop | null> {
  const { data, error } = await supabase.from("shops").select("*").eq("owner_id", userId).maybeSingle();
  if (error) throw error;
  return data;
}

export async function saveShop(userId: string, input: ShopInput, shopId?: string): Promise<Shop> {
  const query = shopId
    ? supabase.from("shops").update(input).eq("id", shopId).eq("owner_id", userId)
    : supabase.from("shops").insert({ ...input, owner_id: userId });
  const { data, error } = await query.select("*").single();
  if (error) throw error;
  return data;
}

export async function fetchShopProducts(shopId: string): Promise<ShopProduct[]> {
  const { data, error } = await supabase.from("shop_products").select("*").eq("shop_id", shopId).order("updated_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function upsertShopProduct(shopId: string, productId: string, price: number, stock: number) {
  const { error } = await supabase
    .from("shop_products")
    .upsert({ shop_id: shopId, product_id: productId, price, stock }, { onConflict: "shop_id,product_id" });
  if (error) throw error;
}

export async function deleteShopProduct(id: string) {
  const { error } = await supabase.from("shop_products").delete().eq("id", id);
  if (error) throw error;
}

export async function fetchPublicShops(): Promise<ShopWithProducts[]> {
  const { data, error } = await supabase.from("shops").select("*, shop_products(*)").order("created_at", { ascending: false }).limit(60);
  if (error) throw error;
  return (data ?? []) as ShopWithProducts[];
}
