import { Home, Scale, Store, ShoppingCart, Truck, Warehouse } from "lucide-react";
import type { TKey } from "@/lib/i18n";

export const navItems = [
  { to: "/", label: "navHome", icon: Home, tour: "nav-home" },
  { to: "/compare", label: "navCompare", icon: Scale, tour: "nav-compare" },
  { to: "/sellers", label: "navSellers", icon: Store, tour: "nav-sellers" },
  { to: "/cart", label: "navCart", icon: ShoppingCart, tour: "nav-cart" },
  { to: "/track", label: "navTrack", icon: Truck, tour: "nav-track" },
] as const satisfies readonly { to: string; label: TKey; icon: unknown; tour: string }[];

/** In seller mode the cart tab becomes the seller's own shop. */
export const sellerNavItems = [
  navItems[0],
  navItems[1],
  navItems[2],
  { to: "/seller", label: "navMyShop", icon: Warehouse, tour: "nav-shop" },
  navItems[4],
] as const;
