import { describe, expect, it } from "vitest";
import { emptyShopForm, isInventoryValid, shopFormErrors } from "./shop";
import { mergeCarts, safeRedirect } from "./app-context";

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
