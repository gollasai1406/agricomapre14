import { describe, expect, it } from "vitest";
import { availabilityOf, clampToStock, inStockListings, productAvailability } from "./availability";
import { bestListing } from "@/components/app/catalog";
import { pickSellerForProduct } from "./advisor";

describe("product availability", () => {
  it("labels stock as out (0), low (1-30) or in stock (31+)", () => {
    expect(availabilityOf(0)).toBe("out");
    expect(availabilityOf(1)).toBe("low");
    expect(availabilityOf(30)).toBe("low");
    expect(availabilityOf(31)).toBe("in");
  });

  it("never lets a buyer order more than the seller has, or anything when out of stock", () => {
    expect(clampToStock(10, 6)).toBe(6);
    expect(clampToStock(3, 6)).toBe(3);
    expect(clampToStock(5, 0)).toBe(0);
  });

  it("hides out-of-stock sellers: Sri Lakshmi (s3) has no BPT 5204 paddy today", () => {
    expect(inStockListings("paddy-bpt5204").map((l) => l.sellerId)).not.toContain("s3");
    expect(productAvailability("paddy-bpt5204")).toMatchObject({ total: 5, available: 4 });
  });

  it("best deal and AI advisor only pick sellers with stock", () => {
    // s5 is out of BT cotton; s3 is out of neem oil
    expect(bestListing("cotton-bt").stock).toBeGreaterThan(0);
    expect(pickSellerForProduct("cotton-bt", ["s5"])).not.toBe("s5");
    expect(pickSellerForProduct("neem-oil", ["s3"])).not.toBe("s3");
  });
});
