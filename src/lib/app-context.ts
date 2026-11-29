import { createContext, useContext } from "react";
import { getListing, getProduct, getSeller, type Bi, type Lang, type Order, type PaymentMethod } from "./data";
import type { TKey } from "./i18n";
import type { Profile } from "./cloud";

/*
 * The app context lives in its own tiny module (no components) so editing the
 * provider never creates a second context object — that mismatch is what caused
 * "useApp must be used inside AppProvider" during live reloads.
 */

export type CartItem = { productId: string; sellerId: string; qty: number };
export type CompareKey = `${string}:${string}`;
export type Role = "buyer" | "seller";
export type AuthUser = { id: string; email: string; name: string; phone?: string; isDemo?: boolean };

export type CheckoutDetails = {
  farmerName: string;
  phone: string;
  village: string;
  mandal: string;
  pincode: string;
  instructions: string;
  payment: PaymentMethod;
};

export type ProfilePatch = Partial<Pick<Profile, "display_name" | "phone" | "village" | "mandal" | "pincode" | "active_role">>;

export type Store = {
  hydrated: boolean;
  lang: Lang;
  langChosen: boolean;
  setLang: (l: Lang) => void;
  t: (key: TKey) => string;
  tb: (value: Bi) => string;
  cart: CartItem[];
  /** Adds to cart, capped at the seller's stock. Returns the quantity now in the cart (0 if out of stock). */
  addToCart: (item: CartItem) => number;
  setCartQty: (productId: string, sellerId: string, qty: number) => void;
  removeFromCart: (productId: string, sellerId: string) => void;
  orders: Order[];
  placeOrders: (details: CheckoutDetails) => Order[];
  compare: CompareKey[];
  toggleCompare: (key: CompareKey) => boolean;
  clearCompare: () => void;
  // account
  authReady: boolean;
  user: AuthUser | null;
  profile: Profile | null;
  cloudSynced: boolean;
  role: Role;
  setRole: (role: Role) => Promise<boolean>;
  saveProfile: (patch: ProfilePatch) => Promise<void>;
  /** Starts a browser-only demo session after the visible demo OTP is verified. */
  startDemoSession: (name: string, phone: string) => void;
  signOut: () => Promise<void>;
};

/** sessionStorage key holding the page to open after sign-in. */
export const POST_AUTH_KEY = "agricompare-post-auth";

export const AppCtx = createContext<Store | null>(null);

export function useApp() {
  const v = useContext(AppCtx);
  if (!v) throw new Error("useApp must be used inside AppProvider");
  return v;
}

export function cartLineCount(cart: CartItem[]) {
  return cart.reduce((s, c) => s + c.qty, 0);
}

export function validCartItems(cart: CartItem[]) {
  return cart.filter((c) => getProduct(c.productId) && getSeller(c.sellerId) && getListing(c.productId, c.sellerId));
}

/** Only accept well-formed cart rows coming back from storage. */
export function parseCart(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((r) => {
    if (!r || typeof r !== "object") return [];
    const { productId, sellerId, qty } = r as Record<string, unknown>;
    if (typeof productId !== "string" || typeof sellerId !== "string" || typeof qty !== "number" || qty < 1) return [];
    return [{ productId, sellerId, qty: Math.floor(qty) }];
  });
}

/** Saved cart first, then anything added as a guest; same product+seller keeps the larger quantity. */
export function mergeCarts(saved: CartItem[], local: CartItem[]): CartItem[] {
  const out = [...saved];
  for (const item of local) {
    const i = out.findIndex((c) => c.productId === item.productId && c.sellerId === item.sellerId);
    if (i === -1) out.push(item);
    else out[i] = { ...out[i]!, qty: Math.max(out[i]!.qty, item.qty) };
  }
  return out;
}

/** Only same-origin paths are allowed as post-sign-in destinations. */
export function safeRedirect(path: unknown): string | undefined {
  if (typeof path !== "string" || !path.startsWith("/") || path.startsWith("//") || path.startsWith("/\\")) return undefined;
  return path;
}
