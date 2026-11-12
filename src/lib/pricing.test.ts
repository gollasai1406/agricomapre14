import { describe, expect, it } from "vitest";
import { getListing, getProduct, getSeller } from "./data";
import { bulkDiscount, orderStage, quote } from "./pricing";

const q = (productId: string, sellerId: string, qty: number) =>
  quote(getListing(productId, sellerId)!, getProduct(productId)!, getSeller(sellerId)!, qty);

describe("pricing", () => {
  it("applies 'Buy 5 bags get ₹150 off' only from 5 bags", () => {
    expect(q("urea-45", "s1", 4).discount).toBe(0);
    expect(q("urea-45", "s1", 5).discount).toBe(150);
    expect(q("urea-45", "s1", 10).subtotal).toBe(2515);
  });

  it("applies percentage bulk discounts", () => {
    expect(bulkDiscount(1335, 10, { minQty: 10, pctOff: 2 })).toBe(267);
  });

  it("charges delivery only beyond the seller's free delivery radius", () => {
    expect(q("dap-50", "s1", 1).deliveryFee).toBe(0); // 6.2 km, free up to 15
    expect(q("dap-50", "s3", 1).deliveryFee).toBe(120); // 18.4 km, free up to 10
  });

  it("computes price per kg for comparison", () => {
    expect(q("urea-45", "s1", 1).perMeasure).toBeCloseTo(5.92, 2);
    expect(q("cotton-bt", "s2", 1).perMeasure).toBeCloseTo(1955.56, 2);
  });

  it("progresses new orders through the four tracking steps", () => {
    const t0 = 1_000_000;
    expect(orderStage({ createdAt: t0 }, t0)).toBe(0);
    expect(orderStage({ createdAt: t0 }, t0 + 90_000)).toBe(1);
    expect(orderStage({ createdAt: t0 }, t0 + 4 * 60_000)).toBe(2);
    expect(orderStage({ createdAt: t0 }, t0 + 9 * 60_000)).toBe(3);
    expect(orderStage({ createdAt: t0, fixedStage: 2 }, t0)).toBe(2);
  });
});
