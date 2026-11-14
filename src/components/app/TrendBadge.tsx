import { TrendingDown, TrendingUp, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import { useApp } from "@/lib/app-context";
import type { PriceStats } from "@/lib/data";

export function trendOf(stats: PriceStats): "down" | "up" | "flat" {
  if (stats.change7d < 0) return "down";
  if (stats.change7d > 0) return "up";
  return "flat";
}

export function TrendBadge({ stats, className }: { stats: PriceStats; className?: string }) {
  const { t } = useApp();
  const trend = trendOf(stats);
  const Icon = trend === "down" ? TrendingDown : trend === "up" ? TrendingUp : Minus;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold",
        trend === "down" && "bg-success-soft text-success",
        trend === "up" && "bg-destructive-soft text-destructive",
        trend === "flat" && "bg-muted text-muted-foreground",
        className,
      )}
    >
      <Icon className="size-4" />
      {trend === "flat" ? t("stable") : `${trend === "down" ? t("priceDrop") : t("priceUp")} ${Math.abs(stats.changePct7d)}%`}
    </span>
  );
}
