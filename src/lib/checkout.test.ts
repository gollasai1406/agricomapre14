import { describe, expect, it } from "vitest";
import { isCheckoutValid } from "./checkout";

const base = { farmerName: "Ramesh", phone: "9876543210", village: "Kollur", mandal: "Tenali", pincode: "522324", instructions: "", payment: "cod" as const };

describe("checkout validation", () => {
  it("accepts complete details", () => expect(isCheckoutValid(base)).toBe(true));
  it("needs a 10-digit mobile", () => expect(isCheckoutValid({ ...base, phone: "98765" })).toBe(false));
  it("needs a 6-digit pincode", () => expect(isCheckoutValid({ ...base, pincode: "5223" })).toBe(false));
  it("needs village and mandal", () => expect(isCheckoutValid({ ...base, village: " " })).toBe(false));
});
