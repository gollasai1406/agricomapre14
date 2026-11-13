import { describe, expect, it } from "vitest";
import { adviceRequestSchema, MAX_PRODUCTS, MAX_SELLERS, pickSellerForProduct, sanitizeAdvice, sellersNear, stateOf, suggestionCost } from "./advisor";

describe("AI crop advisor rules", () => {
  it("requires the farmer to give a crop or describe a need", () => {
    expect(adviceRequestSchema.safeParse({ crop: "", needs: "", lang: "en" }).success).toBe(false);
    expect(adviceRequestSchema.safeParse({ crop: "Paddy", lang: "te" }).success).toBe(true);
    expect(adviceRequestSchema.safeParse({ needs: "yellow leaves", lang: "en" }).success).toBe(true);
  });

  it("drops products and sellers that are not in the catalog", () => {
    const a = sanitizeAdvice(
      {
        summary: "ok",
        products: [
          { productId: "urea-45", reason: "r", howToUse: "h", quantity: 3 },
          { productId: "made-up", reason: "r", howToUse: "h", quantity: 1 },
        ],
        sellers: [{ sellerId: "s1", reason: "near" }, { sellerId: "s99", reason: "fake" }],
        tips: [],
        notInCatalog: "",
      },
      "Tenali",
    );
    expect(a.products.map((p) => p.productId)).toEqual(["urea-45"]);
    expect(a.sellers.map((s) => s.sellerId)).toEqual(["s1"]);
  });

  it(`caps suggestions at ${MAX_PRODUCTS} products and ${MAX_SELLERS} sellers`, () => {
    const ids = ["urea-45", "dap-50", "npk-191919", "neem-oil", "vermicompost", "glyphosate"];
    const a = sanitizeAdvice(
      {
        summary: "",
        products: ids.map((productId) => ({ productId, reason: "", howToUse: "", quantity: 1 })),
        sellers: ["s1", "s2", "s3", "s4", "s5"].map((sellerId) => ({ sellerId, reason: "" })),
        tips: ["a", "b", "c", "d", "e"],
        notInCatalog: "",
      },
      "",
    );
    expect(a.products).toHaveLength(4);
    expect(a.sellers).toHaveLength(3);
    expect(a.tips).toHaveLength(4);
  });

  it("buys from a suggested seller only if that seller stocks the product", () => {
    // s3 does not stock chlorpyrifos; cheapest stockist is s4 at ₹410
    expect(pickSellerForProduct("chlorpyrifos", ["s3"])).toBe("s4");
    expect(pickSellerForProduct("chlorpyrifos", ["s3", "s2"])).toBe("s2");
  });

  it("prefers sellers in the farmer's state from the pincode", () => {
    expect(stateOf("Jangaon 506167")).toBe("Telangana");
    expect(stateOf("Kollur 522324")).toBe("Andhra Pradesh");
    expect(sellersNear("506167")[0]!.state.en).toBe("Telangana");
    expect(sellersNear("Hanumakonda")[0]!.id).toBe("s2");
  });

  it("estimates cost including the bulk discount", () => {
    // Urea at s1: ₹266.5 × 5 = 1332.5, minus ₹150 for 5+ bags
    expect(suggestionCost({ productId: "urea-45", sellerId: "s1", qty: 5, reason: "", howToUse: "" })).toBe(1182.5);
  });

  it("clamps suggested quantity to at least 1 pack", () => {
    const a = sanitizeAdvice({ summary: "", products: [{ productId: "dap-50", reason: "", howToUse: "", quantity: 0 }], sellers: [], tips: [], notInCatalog: "" }, "");
    expect(a.products[0]!.qty).toBe(1);
  });
});
