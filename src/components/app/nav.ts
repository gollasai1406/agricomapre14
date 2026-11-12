import { Home, Scale, Store, ShoppingCart, Truck } from "lucide-react";
import type { TKey } from "@/lib/i18n";

export const navItems = [
  { to: "/", label: "navHome", icon: Home },
  { to: "/compare", label: "navCompare", icon: Scale },
  { to: "/sellers", label: "navSellers", icon: Store },
  { to: "/cart", label: "navCart", icon: ShoppingCart },
  { to: "/track", label: "navTrack", icon: Truck },
] as const satisfies readonly { to: string; label: TKey; icon: unknown }[];
