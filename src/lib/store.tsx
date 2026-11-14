import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { drivers, getListing, getProduct, getSeller, sampleOrders, type Bi, type Lang, type Order, type PaymentMethod } from "./data";
import { bi, translate, type TKey } from "./i18n";
import { bulkDiscount, deliveryFeeFor, round2 } from "./pricing";

export type CartItem = { productId: string; sellerId: string; qty: number };
export type CompareKey = `${string}:${string}`;

export type CheckoutDetails = {
  farmerName: string;
  phone: string;
  village: string;
  mandal: string;
  pincode: string;
  instructions: string;
  payment: PaymentMethod;
};

type Store = {
  hydrated: boolean;
  lang: Lang;
  langChosen: boolean;
  setLang: (l: Lang) => void;
  t: (key: TKey) => string;
  tb: (value: Bi) => string;
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  setCartQty: (productId: string, sellerId: string, qty: number) => void;
  removeFromCart: (productId: string, sellerId: string) => void;
  orders: Order[];
  placeOrders: (details: CheckoutDetails) => Order[];
  compare: CompareKey[];
  toggleCompare: (key: CompareKey) => boolean;
  clearCompare: () => void;
};

const Ctx = createContext<Store | null>(null);

const KEY = "raithu-mitra-v1";

type Persisted = { lang?: Lang | undefined; cart?: CartItem[]; orders?: Order[]; compare?: CompareKey[] };

export function AppProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [lang, setLangState] = useState<Lang>("en");
  const [langChosen, setLangChosen] = useState(true);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [userOrders, setUserOrders] = useState<Order[]>([]);
  const [compare, setCompare] = useState<CompareKey[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KEY);
      const data: Persisted = raw ? JSON.parse(raw) : {};
      if (data.lang) setLangState(data.lang);
      setLangChosen(Boolean(data.lang));
      if (Array.isArray(data.cart)) setCart(data.cart);
      if (Array.isArray(data.orders)) setUserOrders(data.orders);
      if (Array.isArray(data.compare)) setCompare(data.compare);
    } catch {
      setLangChosen(false);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const data: Persisted = { lang: langChosen ? lang : undefined, cart, orders: userOrders, compare };
    window.localStorage.setItem(KEY, JSON.stringify(data));
  }, [hydrated, lang, langChosen, cart, userOrders, compare]);

  useEffect(() => {
    document.documentElement.lang = lang === "te" ? "te" : "en";
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    setLangChosen(true);
  }, []);

  const addToCart = useCallback((item: CartItem) => {
    setCart((prev) => {
      const i = prev.findIndex((c) => c.productId === item.productId && c.sellerId === item.sellerId);
      if (i === -1) return [...prev, item];
      const next = [...prev];
      const cur = next[i]!;
      next[i] = { ...cur, qty: cur.qty + item.qty };
      return next;
    });
  }, []);

  const setCartQty = useCallback((productId: string, sellerId: string, qty: number) => {
    setCart((prev) =>
      prev.map((c) => (c.productId === productId && c.sellerId === sellerId ? { ...c, qty: Math.max(1, Math.floor(qty) || 1) } : c)),
    );
  }, []);

  const removeFromCart = useCallback((productId: string, sellerId: string) => {
    setCart((prev) => prev.filter((c) => !(c.productId === productId && c.sellerId === sellerId)));
  }, []);

  const placeOrders = useCallback(
    (details: CheckoutDetails) => {
      const bySeller = new Map<string, CartItem[]>();
      cart.forEach((c) => bySeller.set(c.sellerId, [...(bySeller.get(c.sellerId) ?? []), c]));
      const now = Date.now();
      const created: Order[] = [];
      let n = 0;
      bySeller.forEach((items, sellerId) => {
        const seller = getSeller(sellerId)!;
        const orderItems = items.map((c) => {
          const l = getListing(c.productId, c.sellerId)!;
          return { productId: c.productId, sellerId, qty: c.qty, unitPrice: l.price, discount: bulkDiscount(l.price, c.qty, l.bulk) };
        });
        const fee = details.payment === "pickup" ? 0 : deliveryFeeFor(seller);
        const subtotal = orderItems.reduce((s, i) => s + i.unitPrice * i.qty - i.discount, 0);
        const id = "AC-" + String(30000 + Math.floor(Math.random() * 69999));
        created.push({
          id,
          createdAt: now,
          ...details,
          sellerId,
          items: orderItems,
          deliveryFee: fee,
          total: round2(subtotal + fee),
          driver: drivers[(now + n++) % drivers.length]!,
        });
      });
      setUserOrders((prev) => [...created, ...prev]);
      setCart([]);
      return created;
    },
    [cart],
  );

  const toggleCompare = useCallback(
    (key: CompareKey) => {
      if (compare.includes(key)) {
        setCompare(compare.filter((k) => k !== key));
        return true;
      }
      if (compare.length >= 3) return false;
      setCompare([...compare, key]);
      return true;
    },
    [compare],
  );

  const value = useMemo<Store>(
    () => ({
      hydrated,
      lang,
      langChosen,
      setLang,
      t: (key) => translate(lang, key),
      tb: (v) => bi(lang, v),
      cart,
      addToCart,
      setCartQty,
      removeFromCart,
      orders: [...userOrders, ...sampleOrders],
      placeOrders,
      compare,
      toggleCompare,
      clearCompare: () => setCompare([]),
    }),
    [hydrated, lang, langChosen, setLang, cart, addToCart, setCartQty, removeFromCart, userOrders, placeOrders, compare, toggleCompare],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useApp must be used inside AppProvider");
  return v;
}

export function cartLineCount(cart: CartItem[]) {
  return cart.reduce((s, c) => s + c.qty, 0);
}

export function validCartItems(cart: CartItem[]) {
  return cart.filter((c) => getProduct(c.productId) && getSeller(c.sellerId) && getListing(c.productId, c.sellerId));
}
