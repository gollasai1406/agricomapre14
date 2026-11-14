import { CircleCheck, CircleAlert, CircleX } from "lucide-react";
import { cn } from "@/lib/utils";
import { availabilityOf } from "@/lib/availability";
import { useApp } from "@/lib/app-context";

export function AvailabilityBadge({ stock, className, showCount = true }: { stock: number; className?: string; showCount?: boolean }) {
  const { t } = useApp();
  const a = availabilityOf(stock);
  const Icon = a === "in" ? CircleCheck : a === "low" ? CircleAlert : CircleX;
  const text =
    a === "out" ? t("outOfStock") : a === "low" ? `${t("lowStock")}${showCount ? ` · ${stock} ${t("onlyLeft")}` : ""}` : `${t("inStock")}${showCount ? ` · ${stock}` : ""}`;
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold",
        a === "in" && "bg-success-soft text-success",
        a === "low" && "bg-accent-soft text-accent-foreground",
        a === "out" && "bg-destructive-soft text-destructive",
        className,
      )}
    >
      <Icon className="size-4" />
      {text}
    </span>
  );
}
