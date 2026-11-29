import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useRouter } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { drivers, getListing, getSeller, sampleOrders, type Lang, type Order } from "./data";
import { bi, translate } from "./i18n";
import { bulkDiscount, deliveryFeeFor, round2 } from "./pricing";
import { clampToStock } from "./availability";
import { fetchOrders, fetchProfile, saveOrders, updateProfile, type Profile } from "./cloud";
import { clearDemoSession, demoUser, readDemoProfile, readDemoSession, updateDemoProfile, writeDemoProfile, writeDemoSession } from "./demo-auth";
import {
  AppCtx,
  POST_AUTH_KEY,
  mergeCarts,
  parseCart,
  safeRedirect,
  type AuthUser,
  type CartItem,
  type CheckoutDetails,
  type CompareKey,
  type ProfilePatch,
  type Role,
  type Store,
} from "./app-context";

const KEY = "raithu-mitra-v1";

type Persisted = { lang?: Lang | undefined; cart?: CartItem[]; orders?: Order[]; compare?: CompareKey[]; role?: Role | undefined };

type SessionUser = { id: string; email?: string | null; user_metadata?: Record<string, unknown> } | null | undefined;
function toUser(u: SessionUser): AuthUser | null {
  if (!u) return null;
  const meta = u.user_metadata ?? {};
  const name = typeof meta["full_name"] === "string" ? meta["full_name"] : typeof meta["name"] === "string" ? meta["name"] : "";
  return { id: u.id, email: u.email ?? "", name };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [hydrated, setHydrated] = useState(false);
  const [lang, setLangState] = useState<Lang>("en");
  const [langChosen, setLangChosen] = useState(true);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [userOrders, setUserOrders] = useState<Order[]>([]);
  const [compare, setCompare] = useState<CompareKey[]>([]);
  const [guestRole, setGuestRole] = useState<Role>("buyer");
  const [authReady, setAuthReady] = useState(false);
  const [cloudUser, setCloudUser] = useState<AuthUser | null>(null);
  const [demoAccount, setDemoAccount] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const user = cloudUser ?? demoAccount;
  const [syncedFor, setSyncedFor] = useState<string | null>(null);
  const ordersRef = useRef(userOrders);
  ordersRef.current = userOrders;
  const langChosenRef = useRef(langChosen);
  langChosenRef.current = langChosen;
  const hadUserRef = useRef(false);

  // Local (guest) data
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KEY);
      const data: Persisted = raw ? JSON.parse(raw) : {};
      if (data.lang) setLangState(data.lang);
      setLangChosen(Boolean(data.lang));
      setCart(parseCart(data.cart));
      if (Array.isArray(data.orders)) setUserOrders(data.orders);
      if (Array.isArray(data.compare)) setCompare(data.compare);
      if (data.role === "seller" || data.role === "buyer") setGuestRole(data.role);
      const demo = readDemoSession();
      if (demo) setDemoAccount(demoUser(demo));
    } catch {
      setLangChosen(false);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const data: Persisted = { lang: langChosen ? lang : undefined, cart, orders: userOrders, compare, role: guestRole };
    window.localStorage.setItem(KEY, JSON.stringify(data));
  }, [hydrated, lang, langChosen, cart, userOrders, compare, guestRole]);

  useEffect(() => {
    document.documentElement.lang = lang === "te" ? "te" : "en";
  }, [lang]);

  // Session
  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setCloudUser(toUser(data.session?.user));
      setAuthReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED" && event !== "INITIAL_SESSION") return;
      const next = toUser(session?.user);
      setCloudUser((prev) => (prev?.id === next?.id && prev?.email === next?.email && prev?.name === next?.name ? prev : next));
      setAuthReady(true);
      if (event !== "INITIAL_SESSION") void router.invalidate();
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [router]);

  // After any sign-in (password, Google, Lovable), go to the page the user wanted.
  useEffect(() => {
    if (!user) return;
    const target = safeRedirect(window.sessionStorage.getItem(POST_AUTH_KEY));
    if (!target) return;
    window.sessionStorage.removeItem(POST_AUTH_KEY);
    void router.navigate({ href: target, replace: true });
  }, [user, router]);

  // Load saved account data once per signed-in user; clear private data on sign-out.
  useEffect(() => {
    if (!hydrated || !authReady) return;
    if (!user) {
      if (hadUserRef.current) {
        hadUserRef.current = false;
        setProfile(null);
        setSyncedFor(null);
        setCart([]);
        setUserOrders([]);
        setCompare([]);
      }
      return;
    }
    hadUserRef.current = true;
    if (syncedFor === user.id) return;
    if (user.isDemo) {
      const session = readDemoSession() ?? { phone: user.phone ?? "", name: user.name };
      setProfile(readDemoProfile(session));
      setSyncedFor(user.id);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const [p, remote] = await Promise.all([fetchProfile(user.id), fetchOrders(user.id)]);
        if (cancelled) return;
        const guestOnly = ordersRef.current.filter((o) => !remote.some((r) => r.id === o.id));
        if (guestOnly.length) await saveOrders(user.id, guestOnly);
        if (cancelled) return;
        setCart((local) => mergeCarts(parseCart(p.cart), local));
        setCompare((local) => (local.length ? local : Array.isArray(p.compare) ? (p.compare as CompareKey[]).slice(0, 3) : []));
        setUserOrders([...guestOnly, ...remote].sort((a, b) => b.createdAt - a.createdAt));
        if (!langChosenRef.current && (p.lang === "en" || p.lang === "te")) {
          setLangState(p.lang);
          setLangChosen(true);
        }
        if (!p.display_name && user.name) {
          p.display_name = user.name.slice(0, 80);
          void updateProfile(user.id, { display_name: p.display_name });
        }
        setProfile(p);
        setSyncedFor(user.id);
      } catch (e) {
        console.error(e);
        if (!cancelled) toast.error(translate(lang, "syncFailed"));
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, authReady, user, syncedFor]);

  // Keep cart, compare list and language saved to the account.
  useEffect(() => {
    if (!user || user.isDemo || syncedFor !== user.id) return;
    const h = setTimeout(() => {
      updateProfile(user.id, { cart, compare, lang }).catch((e) => console.error(e));
    }, 700);
    return () => clearTimeout(h);
  }, [user, syncedFor, cart, compare, lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    setLangChosen(true);
  }, []);

  const addToCart = useCallback(
    (item: CartItem) => {
      const stock = getListing(item.productId, item.sellerId)?.stock ?? 0;
      if (stock <= 0) return 0;
      const existing = cart.find((c) => c.productId === item.productId && c.sellerId === item.sellerId);
      const qty = clampToStock((existing?.qty ?? 0) + item.qty, stock);
      setCart((prev) => {
        const i = prev.findIndex((c) => c.productId === item.productId && c.sellerId === item.sellerId);
        if (i === -1) return [...prev, { ...item, qty }];
        const next = [...prev];
        next[i] = { ...next[i]!, qty };
        return next;
      });
      return qty;
    },
    [cart],
  );

  const setCartQty = useCallback((productId: string, sellerId: string, qty: number) => {
    const stock = getListing(productId, sellerId)?.stock ?? 0;
    setCart((prev) => prev.map((c) => (c.productId === productId && c.sellerId === sellerId ? { ...c, qty: Math.max(1, clampToStock(qty, stock)) } : c)));
  }, []);

  const removeFromCart = useCallback((productId: string, sellerId: string) => {
    setCart((prev) => prev.filter((c) => !(c.productId === productId && c.sellerId === sellerId)));
  }, []);

  const placeOrders = useCallback(
    (details: CheckoutDetails) => {
      const bySeller = new Map<string, CartItem[]>();
      cart
        .filter((c) => (getListing(c.productId, c.sellerId)?.stock ?? 0) > 0)
        .forEach((c) => bySeller.set(c.sellerId, [...(bySeller.get(c.sellerId) ?? []), c]));
      const now = Date.now();
      const created: Order[] = [];
      let n = 0;
      bySeller.forEach((items, sellerId) => {
        const seller = getSeller(sellerId)!;
        const orderItems = items.map((c) => {
          const l = getListing(c.productId, c.sellerId)!;
          const qty = clampToStock(c.qty, l.stock);
          return { productId: c.productId, sellerId, qty, unitPrice: l.price, discount: bulkDiscount(l.price, qty, l.bulk) };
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
      if (user && !user.isDemo) {
        saveOrders(user.id, created).catch((e) => {
          console.error(e);
          toast.error(translate(lang, "syncFailed"));
        });
      }
      if (user) {
        const patch: ProfilePatch = {};
        if (!profile?.display_name) patch.display_name = details.farmerName;
        if (!profile?.phone) patch.phone = details.phone;
        if (!profile?.village) patch.village = details.village;
        if (!profile?.mandal) patch.mandal = details.mandal;
        if (!profile?.pincode) patch.pincode = details.pincode;
        if (Object.keys(patch).length && profile) {
          const next = { ...profile, ...patch };
          setProfile(next);
          if (user.isDemo) writeDemoProfile(next);
          else updateProfile(user.id, patch).catch((e) => console.error(e));
        }
      }
      return created;
    },
    [cart, user, profile, lang],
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

  const saveProfile = useCallback(
    async (patch: ProfilePatch) => {
      if (!user) throw new Error("Not signed in");
      if (user.isDemo) {
        setProfile((p) => (p ? updateDemoProfile(p, patch) : p));
        return;
      }
      await updateProfile(user.id, patch);
      setProfile((p) => (p ? { ...p, ...patch } : p));
    },
    [user],
  );

  const setRole = useCallback(
    async (role: Role) => {
      if (!user) {
        setGuestRole(role);
        return true;
      }
      if (user.isDemo) {
        setProfile((p) => (p ? updateDemoProfile(p, { active_role: role }) : p));
        return true;
      }
      setProfile((p) => (p ? { ...p, active_role: role } : p));
      try {
        await updateProfile(user.id, { active_role: role });
      } catch (e) {
        console.error(e);
      }
      return true;
    },
    [user],
  );

  const startDemoSession = useCallback((name: string, phone: string) => {
    const session = writeDemoSession(phone, name);
    setProfile(null);
    setSyncedFor(null);
    setDemoAccount(demoUser(session));
    setAuthReady(true);
  }, []);

  const signOut = useCallback(async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    if (user?.isDemo) {
      clearDemoSession();
      setDemoAccount(null);
    } else {
      await supabase.auth.signOut();
    }
    void router.navigate({ to: "/", replace: true });
  }, [queryClient, router, user]);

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
      authReady,
      user,
      profile,
      cloudSynced: Boolean(user && !user.isDemo && syncedFor === user.id),
      role: user ? (profile?.active_role === "seller" ? "seller" : "buyer") : guestRole,
      setRole,
      saveProfile,
      startDemoSession,
      signOut,
    }),
    [hydrated, lang, langChosen, setLang, cart, addToCart, setCartQty, removeFromCart, userOrders, placeOrders, compare, toggleCompare, authReady, user, profile, syncedFor, guestRole, setRole, saveProfile, startDemoSession, signOut],
  );

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}
