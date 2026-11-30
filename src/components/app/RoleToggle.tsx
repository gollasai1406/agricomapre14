import { useNavigate, useRouterState } from "@tanstack/react-router";
import { ShoppingBag, Store } from "lucide-react";
import { toast } from "sonner";
import { useApp, type Role } from "@/lib/app-context";
import { cn } from "@/lib/utils";

type Variant = "header" | "card";

export function RoleToggle({ variant = "header", className }: { variant?: Variant; className?: string }) {
  const { role, setRole, t } = useApp();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  async function choose(next: Role) {
    if (next === role) {
      if (next === "seller" && pathname !== "/seller") void navigate({ to: "/seller" });
      return;
    }
    await setRole(next);
    if (next === "seller") {
      toast.success(t("nowSeller"));
      if (pathname !== "/seller") void navigate({ to: "/seller" });
    } else {
      toast.success(t("nowBuyer"));
      if (pathname === "/seller") void navigate({ to: "/" });
    }
  }

  const items: { value: Role; label: string; Icon: typeof ShoppingBag }[] = [
    { value: "buyer", label: t("buyerMode"), Icon: ShoppingBag },
    { value: "seller", label: t("sellerMode"), Icon: Store },
  ];

  if (variant === "card") {
    return (
      <div className={cn("grid grid-cols-2 gap-2 rounded-2xl bg-muted p-1.5", className)} role="group" aria-label={t("youAreMode")}>
        {items.map(({ value, label, Icon }) => {
          const active = role === value;
          return (
            <button
              key={value}
              type="button"
              onClick={() => void choose(value)}
              aria-pressed={active}
              className={cn(
                "flex h-12 items-center justify-center gap-2 rounded-xl px-3 text-base font-bold transition-colors",
                active ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className="size-5 shrink-0" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      data-tour="role"
      className={cn("inline-flex h-10 items-center rounded-full bg-primary-deep/90 p-1 text-xs font-bold text-primary-foreground xl:h-11 xl:text-sm", className)}
      role="group"
      aria-label={t("youAreMode")}
    >
      {items.map(({ value, label, Icon }) => {
        const active = role === value;
        return (
          <button
            key={value}
            type="button"
            onClick={() => void choose(value)}
            aria-pressed={active}
            className={cn(
              "flex h-8 items-center gap-1 whitespace-nowrap rounded-full px-2.5 transition-colors xl:h-9 xl:gap-1.5 xl:px-3",
              active ? "bg-accent text-accent-foreground shadow-sm" : "text-primary-foreground/85 hover:text-primary-foreground",
            )}
          >
            <Icon className="size-4 shrink-0" />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}