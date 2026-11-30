import { useApp } from "@/lib/app-context";
import type { ShopForm } from "@/lib/shop";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type Props = {
  form: ShopForm;
  errors: (keyof ShopForm)[];
  onChange: (patch: Partial<ShopForm>) => void;
};

export function ShopFormFields({ form, errors, onChange }: Props) {
  const { t, tb } = useApp();
  const bad = (k: keyof ShopForm) => errors.includes(k);
  const fieldCls = (k: keyof ShopForm) => cn("mt-1.5 h-12 rounded-xl text-base", bad(k) && "border-destructive ring-1 ring-destructive");

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="shop-name" className="text-sm font-bold">{t("shopName")} *</Label>
          <Input
            id="shop-name"
            value={form.name}
            onChange={(e) => onChange({ name: e.target.value })}
            placeholder={tb({ en: "e.g. Sri Sai Agro Centre", te: "ఉదా. శ్రీ సాయి అగ్రో సెంటర్" })}
            maxLength={80}
            className={fieldCls("name")}
          />
        </div>
        <div>
          <Label htmlFor="shop-owner" className="text-sm font-bold">{t("ownerName")} *</Label>
          <Input
            id="shop-owner"
            value={form.owner_name}
            onChange={(e) => onChange({ owner_name: e.target.value })}
            placeholder={tb({ en: "e.g. K. Ramesh", te: "ఉదా. కె. రమేష్" })}
            maxLength={80}
            className={fieldCls("owner_name")}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="shop-phone" className="text-sm font-bold">{t("shopPhone")} *</Label>
          <Input
            id="shop-phone"
            type="tel"
            inputMode="numeric"
            value={form.phone}
            onChange={(e) => onChange({ phone: e.target.value.replace(/[^\d+\s-]/g, "").slice(0, 14) })}
            placeholder="9876543210"
            className={fieldCls("phone")}
          />
        </div>
        <div>
          <Label htmlFor="shop-license" className="text-sm font-bold">{t("licenseNo")}</Label>
          <Input
            id="shop-license"
            value={form.license}
            onChange={(e) => onChange({ license: e.target.value })}
            placeholder="AP-GNT-FERT-2026-014"
            maxLength={40}
            className={fieldCls("license")}
          />
        </div>
      </div>

      <div>
        <Label htmlFor="shop-street" className="text-sm font-bold">{t("streetLandmark")}</Label>
        <Input
          id="shop-street"
          value={form.street}
          onChange={(e) => onChange({ street: e.target.value })}
          placeholder={tb({ en: "Main Road, near Rythu Bazaar", te: "మెయిన్ రోడ్, రైతు బజార్ దగ్గర" })}
          maxLength={120}
          className={fieldCls("street")}
        />
      </div>

      <div className="grid items-end gap-4 sm:grid-cols-3">
        <div>
          <Label htmlFor="shop-village" className="text-sm font-bold">{t("village")} *</Label>
          <Input
            id="shop-village"
            value={form.village}
            onChange={(e) => onChange({ village: e.target.value })}
            placeholder={tb({ en: "e.g. Kollur", te: "ఉదా. కొల్లూరు" })}
            maxLength={80}
            className={fieldCls("village")}
          />
        </div>
        <div>
          <Label htmlFor="shop-mandal" className="text-sm font-bold">{t("mandal")} *</Label>
          <Input
            id="shop-mandal"
            value={form.mandal}
            onChange={(e) => onChange({ mandal: e.target.value })}
            placeholder={tb({ en: "e.g. Tenali", te: "ఉదా. తెనాలి" })}
            maxLength={60}
            className={fieldCls("mandal")}
          />
        </div>
        <div>
          <Label htmlFor="shop-district" className="text-sm font-bold">{t("district")} *</Label>
          <Input
            id="shop-district"
            value={form.district}
            onChange={(e) => onChange({ district: e.target.value })}
            placeholder={tb({ en: "e.g. Guntur", te: "ఉదా. గుంటూరు" })}
            maxLength={60}
            className={fieldCls("district")}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <Label htmlFor="shop-state" className="text-sm font-bold">{t("stateLabel")} *</Label>
          <select
            id="shop-state"
            value={form.state}
            onChange={(e) => onChange({ state: e.target.value === "Telangana" ? "Telangana" : "Andhra Pradesh" })}
            className="mt-1.5 flex h-12 w-full rounded-xl border border-input bg-background px-3 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="Andhra Pradesh">Andhra Pradesh</option>
            <option value="Telangana">Telangana</option>
          </select>
        </div>
        <div>
          <Label htmlFor="shop-pincode" className="text-sm font-bold">{t("pincode")} *</Label>
          <Input
            id="shop-pincode"
            inputMode="numeric"
            value={form.pincode}
            onChange={(e) => onChange({ pincode: e.target.value.replace(/\D/g, "").slice(0, 6) })}
            placeholder="522201"
            maxLength={6}
            className={fieldCls("pincode")}
          />
        </div>
        <div>
          <Label htmlFor="shop-delivery" className="text-sm font-bold">{t("deliveryKm")}</Label>
          <Input
            id="shop-delivery"
            type="number"
            min={0}
            max={100}
            step={1}
            value={form.delivery_km}
            onChange={(e) => onChange({ delivery_km: e.target.value })}
            placeholder="15"
            className={fieldCls("delivery_km")}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="shop-hours" className="text-sm font-bold">{t("shopHours")}</Label>
          <Input
            id="shop-hours"
            value={form.hours}
            onChange={(e) => onChange({ hours: e.target.value })}
            placeholder="8:00 AM – 8:00 PM"
            maxLength={60}
            className={fieldCls("hours")}
          />
        </div>
        <div>
          <Label htmlFor="shop-about" className="text-sm font-bold">{t("shopAbout")}</Label>
          <Textarea
            id="shop-about"
            value={form.description}
            onChange={(e) => onChange({ description: e.target.value })}
            placeholder={tb({ en: "Bulk discounts, soil testing, or credit info…", te: "బల్క్ డిస్కౌంట్లు, ఇతర వివరాలు…" })}
            maxLength={500}
            rows={2}
            className="mt-1.5 rounded-xl text-base"
          />
        </div>
      </div>
    </div>
  );
}