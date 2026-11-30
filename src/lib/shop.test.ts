import { beforeEach, describe, expect, it } from "vitest";
import { emptyShopForm, isInventoryValid, shopFormErrors, shopToForm, toShopInput } from "./shop";
import { mergeCarts, safeRedirect } from "./app-context";
import { deleteLocalShopProduct, LOCAL_SHOPS_KEY, mergePublicShops, readLocalShop, saveLocalShop, upsertLocalShopProduct } from "./local-shop";

const good = { ...emptyShopForm, name: "Sai Agro", owner_name: "K. Sai", phone: "9876543210", village: "Kollur", mandal: "Tenali", district: "Guntur", pincode: "522324" };

describe("seller shop setup", () => {
  it("accepts a complete shop", () => {
    expect(shopFormErrors(good)).toEqual([]);
  });
  it("requires shop name, owner, valid mobile, village, mandal, district and 6-digit pincode", () => {
    expect(shopFormErrors(emptyShopForm)).toEqual(["name", "owner_name", "phone", "village", "mandal", "district", "pincode"]);
    expect(shopFormErrors({ ...good, phone: "5876543210" })).toEqual(["phone"]);
    expect(shopFormErrors({ ...good, pincode: "52232" })).toEqual(["pincode"]);
  });
  it("limits home delivery to 0-100 km", () => {
    expect(shopFormErrors({ ...good, delivery_km: "120" })).toEqual(["delivery_km"]);
  });
  it("needs a positive price and whole-number stock (0 = out of stock)", () => {
    expect(isInventoryValid(266.5, 0)).toBe(true);
    expect(isInventoryValid(0, 10)).toBe(false);
    expect(isInventoryValid(100, 2.5)).toBe(false);
  });
  it("normalizes +91 phone prefixes when validating and converting shop forms", () => {
    expect(shopFormErrors({ ...good, phone: "+91 9876543210" })).toEqual([]);
    expect(toShopInput({ ...good, phone: "+91 9876543210" }).phone).toBe("9876543210");
  });
});

describe("local seller shop storage", () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    (globalThis as unknown as { window: { localStorage: Storage } }).window = {
      localStorage: {
        get length() { return store.size; },
        clear: () => store.clear(),
        getItem: (k: string) => store.get(k) ?? null,
        key: (i: number) => [...store.keys()][i] ?? null,
        removeItem: (k: string) => { store.delete(k); },
        setItem: (k: string, v: string) => { store.set(k, v); },
      },
    };
    window.localStorage.removeItem(LOCAL_SHOPS_KEY);
  });

  it("saves shop details, manages product price/stock, marks out of stock, and merges with cloud shops", () => {
    const saved = saveLocalShop("demo-9876543210", toShopInput(good));
    expect(readLocalShop("demo-9876543210")?.name).toBe("Sai Agro");
    expect(shopToForm(saved).pincode).toBe("522324");

    const added = upsertLocalShopProduct("demo-9876543210", "urea-45", 266.5, 40);
    expect(added).toHaveLength(1);
    expect(added[0]?.stock).toBe(40);

    const out = upsertLocalShopProduct("demo-9876543210", "urea-45", 266.5, 0);
    expect(out[0]?.stock).toBe(0);

    const merged = mergePublicShops([saved], [saved]);
    expect(merged).toHaveLength(1);

    const afterDelete = deleteLocalShopProduct("demo-9876543210", out[0]!.id);
    expect(afterDelete).toHaveLength(0);
  });
});

describe("saved account data", () => {
  it("merges a guest cart into the saved cart without losing items", () => {
    const merged = mergeCarts([{ productId: "urea-45", sellerId: "s1", qty: 2 }], [{ productId: "urea-45", sellerId: "s1", qty: 5 }, { productId: "dap-50", sellerId: "s2", qty: 1 }]);
    expect(merged).toEqual([{ productId: "urea-45", sellerId: "s1", qty: 5 }, { productId: "dap-50", sellerId: "s2", qty: 1 }]);
  });
  it("only redirects to pages inside the app after sign-in", () => {
    expect(safeRedirect("/seller")).toBe("/seller");
    expect(safeRedirect("//evil.com")).toBeUndefined();
    expect(safeRedirect("https://evil.com")).toBeUndefined();
  });
});
