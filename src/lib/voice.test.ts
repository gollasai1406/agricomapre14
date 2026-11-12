import { describe, expect, it } from "vitest";
import { spokenToDigits } from "./voice";

describe("spokenToDigits", () => {
  it("reads digits, Telugu numerals and number words", () => {
    expect(spokenToDigits("98765 43210")).toBe("9876543210");
    expect(spokenToDigits("౧౦ bags")).toBe("10");
    expect(spokenToDigits("పది బస్తాలు")).toBe("10");
    expect(spokenToDigits("five bags")).toBe("5");
  });
});
