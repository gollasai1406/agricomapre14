import { describe, expect, it } from "vitest";
import { DEMO_OTP, isValidDemoOtp, isValidDemoPhone, normalizeDemoPhone } from "./demo-auth";

describe("demo mobile OTP", () => {
  it("accepts a 10-digit Indian mobile and normalizes +91", () => {
    expect(normalizeDemoPhone("+91 98765 43210")).toBe("9876543210");
    expect(isValidDemoPhone("+91 98765 43210")).toBe(true);
  });

  it("rejects an invalid mobile number", () => {
    expect(isValidDemoPhone("12345")).toBe(false);
    expect(isValidDemoPhone("5876543210")).toBe(false);
  });

  it("accepts only the displayed six-digit demo code", () => {
    expect(DEMO_OTP).toBe("123456");
    expect(isValidDemoOtp("123456")).toBe(true);
    expect(isValidDemoOtp("123457")).toBe(false);
    expect(isValidDemoOtp("12345")).toBe(false);
  });
});
