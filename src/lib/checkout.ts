import type { CheckoutDetails } from "./app-context";

/** Name, a 10-digit Indian mobile (starts 6-9), village, mandal and a 6-digit pincode are required. */
export function isCheckoutValid(d: CheckoutDetails) {
  return d.farmerName.trim().length > 1 && /^[6-9]\d{9}$/.test(d.phone) && d.village.trim().length > 0 && d.mandal.trim().length > 0 && /^\d{6}$/.test(d.pincode);
}
