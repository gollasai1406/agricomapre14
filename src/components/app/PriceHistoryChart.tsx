import { ClientOnly } from "@tanstack/react-router";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatINR } from "@/lib/pricing";
import { useApp } from "@/lib/app-context";

export function PriceHistoryChart({ data }: { data: { day: number; price: number }[] }) {
  const { lang } = useApp();
  const dayLabel = (d: number) => (d === 0 ? (lang === "te" ? "ఈరోజు" : "Today") : `${d}${lang === "te" ? "రో" : "d"}`);
  return (
    <ClientOnly fallback={<div className="h-56 animate-pulse rounded-2xl bg-muted" />}>
      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 8, bottom: 0, left: -8 }}>
            <defs>
              <linearGradient id="priceFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.35} />
                <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="var(--color-border)" strokeDasharray="4 4" vertical={false} />
            <XAxis dataKey="day" tickFormatter={dayLabel} interval={6} tick={{ fill: "var(--color-muted-foreground)", fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis
              domain={["dataMin - 10", "dataMax + 10"]}
              tickFormatter={(v: number) => `₹${Math.round(v)}`}
              tick={{ fill: "var(--color-muted-foreground)", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              width={64}
            />
            <Tooltip
              formatter={(v: number) => [formatINR(v), lang === "te" ? "కనిష్ట ధర" : "Lowest price"]}
              labelFormatter={(d: number) => dayLabel(d)}
              contentStyle={{ borderRadius: 12, border: "1px solid var(--color-border)", background: "var(--color-card)", fontWeight: 600 }}
            />
            <Area type="monotone" dataKey="price" stroke="var(--color-primary)" strokeWidth={3} fill="url(#priceFill)" activeDot={{ r: 6, fill: "var(--color-accent)" }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </ClientOnly>
  );
}
