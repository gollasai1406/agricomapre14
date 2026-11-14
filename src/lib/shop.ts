import type { ShopInput } from "./cloud";

export type ShopForm = {
  name: string;
  owner_name: string;
  phone: string;
  license: string;
  street: string;
  village: string;
  mandal: string;
  district: string;
  state: "Andhra Pradesh" | "Telangana";
  pincode: string;
  hours: string;
  delivery_km: string;
  description: string;
};

export const emptyShopForm: ShopForm = {
  name: "", owner_name: "", phone: "", license: "", street: "", village: "", mandal: "", district: "",
  state: "Andhra Pradesh", pincode: "", hours: "", delivery_km: "0", description: "",
};

/** Shop name, owner, a 10-digit mobile (6-9 start), village, mandal, district and a 6-digit pincode are required. */
export function shopFormErrors(f: ShopForm): (keyof ShopForm)[] {
  const errs: (keyof ShopForm)[] = [];
  if (f.name.trim().length < 2) errs.push("name");
  if (f.owner_name.trim().length < 2) errs.push("owner_name");
  if (!/^[6-9]\d{9}$/.test(f.phone)) errs.push("phone");
  if (!f.village.trim()) errs.push("village");
  if (!f.mandal.trim()) errs.push("mandal");
  if (!f.district.trim()) errs.push("district");
  if (!/^\d{6}$/.test(f.pincode)) errs.push("pincode");
  const km = Number(f.delivery_km || 0);
  if (!Number.isInteger(km) || km < 0 || km > 100) errs.push("delivery_km");
  return errs;
}

export function toShopInput(f: ShopForm): ShopInput {
  return {
    name: f.name.trim(), owner_name: f.owner_name.trim(), phone: f.phone, license: f.license.trim(), street: f.street.trim(),
    village: f.village.trim(), mandal: f.mandal.trim(), district: f.district.trim(), state: f.state, pincode: f.pincode,
    hours: f.hours.trim(), delivery_km: Number(f.delivery_km || 0), description: f.description.trim(),
  };
}

/** Seller inventory entry: price must be positive and stock a whole number 0..1,000,000. */
export function isInventoryValid(price: number, stock: number) {
  return Number.isFinite(price) && price > 0 && price < 1_000_000 && Number.isInteger(stock) && stock >= 0 && stock <= 1_000_000;
}
