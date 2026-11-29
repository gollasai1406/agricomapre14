import type { Shop, ShopInput } from "./cloud";
import { normalizeDemoPhone } from "./demo-auth";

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

/** Convert an existing shop record into editable form state. */
export function shopToForm(s: Shop): ShopForm {
  return {
    name: s.name,
    owner_name: s.owner_name,
    phone: s.phone,
    license: s.license,
    street: s.street,
    village: s.village,
    mandal: s.mandal,
    district: s.district,
    state: s.state === "Telangana" ? "Telangana" : "Andhra Pradesh",
    pincode: s.pincode,
    hours: s.hours,
    delivery_km: String(s.delivery_km ?? 0),
    description: s.description,
  };
}

/** Shop name, owner, a 10-digit mobile (6-9 start), village, mandal, district and a 6-digit pincode are required. */
export function shopFormErrors(f: ShopForm): (keyof ShopForm)[] {
  const errs: (keyof ShopForm)[] = [];
  const name = f.name.trim();
  const owner = f.owner_name.trim();
  const phone = normalizeDemoPhone(f.phone);
  const village = f.village.trim();
  const mandal = f.mandal.trim();
  const district = f.district.trim();
  const pincode = f.pincode.trim();
  if (name.length < 2 || name.length > 80) errs.push("name");
  if (owner.length < 2 || owner.length > 80) errs.push("owner_name");
  if (!/^[6-9]\d{9}$/.test(phone)) errs.push("phone");
  if (!village || village.length > 80) errs.push("village");
  if (!mandal || mandal.length > 60) errs.push("mandal");
  if (!district || district.length > 60) errs.push("district");
  if (!/^\d{6}$/.test(pincode)) errs.push("pincode");
  const km = Number(f.delivery_km === "" ? 0 : f.delivery_km);
  if (!Number.isInteger(km) || km < 0 || km > 100) errs.push("delivery_km");
  return errs;
}

export function toShopInput(f: ShopForm): ShopInput {
  return {
    name: f.name.trim().slice(0, 80),
    owner_name: f.owner_name.trim().slice(0, 80),
    phone: normalizeDemoPhone(f.phone),
    license: f.license.trim().slice(0, 40),
    street: f.street.trim().slice(0, 120),
    village: f.village.trim().slice(0, 80),
    mandal: f.mandal.trim().slice(0, 60),
    district: f.district.trim().slice(0, 60),
    state: f.state,
    pincode: f.pincode.trim(),
    hours: f.hours.trim().slice(0, 60),
    delivery_km: Number(f.delivery_km || 0),
    description: f.description.trim().slice(0, 500),
  };
}

/** Seller inventory entry: price must be positive and stock a whole number 0..1,000,000. */
export function isInventoryValid(price: number, stock: number) {
  return Number.isFinite(price) && price > 0 && price < 1_000_000 && Number.isInteger(stock) && stock >= 0 && stock <= 1_000_000;
}
