import { getProduct, getSeller, type Bi, type Order, type PaymentMethod } from "@/lib/data";
import type { TKey } from "@/lib/i18n";
import { formatINR } from "@/lib/pricing";

export const paymentLabel: Record<PaymentMethod, TKey> = {
  upi: "payUpi",
  kcc: "payKcc",
  cod: "payCod",
  pickup: "payPickup",
};

export function receiptText(order: Order, t: (k: TKey) => string, tb: (v: Bi) => string): string {
  const seller = getSeller(order.sellerId);
  const lines = order.items.map((i) => {
    const p = getProduct(i.productId);
    const line = i.unitPrice * i.qty - i.discount;
    return `• ${p ? tb(p.name) : i.productId} — ${i.qty} × ${formatINR(i.unitPrice)}${i.discount ? ` − ${formatINR(i.discount)}` : ""} = ${formatINR(line)}`;
  });
  return [
    `${t("appName")} — ${t("orderId")}: ${order.id}`,
    `${t("placedOn")}: ${new Date(order.createdAt).toLocaleString("en-IN")}`,
    seller ? `${t("seller")}: ${tb(seller.name)} (${t("license")} ${seller.license})` : "",
    `${t("deliverTo")}: ${order.farmerName}, ${order.village}, ${order.mandal} ${order.pincode} · ${order.phone}`,
    "",
    ...lines,
    `${t("delivery")}: ${order.deliveryFee === 0 ? t("free") : formatINR(order.deliveryFee)}`,
    `${t("total")}: ${formatINR(order.total)}`,
    `${t("paidVia")}: ${t(paymentLabel[order.payment])}`,
  ]
    .filter((l, i) => l !== "" || i === 4)
    .join("\n");
}

export function downloadReceipt(order: Order, text: string) {
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${order.id}-receipt.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function whatsappUrl(text: string) {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
