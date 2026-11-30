import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Clock, Cloud, Edit3, HardDrive, MapPin, Phone, Save, ShieldCheck, Store, Truck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { RoleToggle } from "@/components/app/RoleToggle";
import { ShopFormFields } from "@/components/app/ShopFormCard";
import { ShopInventoryPanel, type InventoryRow } from "@/components/app/ShopInventoryPanel";
import { POST_AUTH_KEY, useApp } from "@/lib/app-context";
import { deleteShopProduct, fetchMyShop, fetchShopProducts, saveShop, upsertShopProduct, type Shop } from "@/lib/cloud";
import { deleteLocalShopProduct, readLocalShop, saveLocalShop, upsertLocalShopProduct } from "@/lib/local-shop";
import { emptyShopForm, shopFormErrors, shopToForm, toShopInput, type ShopForm } from "@/lib/shop";

export const Route = createFileRoute("/seller")({
  head: () => ({
    meta: [
      { title: "My Shop – Seller Setup | AgriCompare" },
      { name: "description", content: "Set up your agri input shop details, location, products, prices and live stock availability for farmers on AgriCompare." },
      { property: "og:title", content: "My Shop – Seller Setup | AgriCompare" },
      { property: "og:description", content: "Manage your shop location, products, prices and stock availability on AgriCompare." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SellerPage,
});

function SellerPage() {
  const { t, tb, user, profile, authReady, hydrated, role, setRole } = useApp();
  const queryClient = useQueryClient();
  const isCloud = Boolean(user && !user.isDemo);
  const ownerId = user?.id ?? "guest";

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [shop, setShop] = useState<Shop | null>(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<ShopForm>(emptyShopForm);
  const [errors, setErrors] = useState<(keyof ShopForm)[]>([]);
  const [items, setItems] = useState<InventoryRow[]>([]);

  useEffect(() => {
    if (hydrated && authReady && role !== "seller") void setRole("seller");
  }, [hydrated, authReady, role, setRole]);

  useEffect(() => {
    if (!hydrated || !authReady) return;
    let cancelled = false;
    setLoading(true);
    const prefill = (): ShopForm => ({
      ...emptyShopForm,
      owner_name: profile?.display_name || user?.name || "",
      phone: profile?.phone || user?.phone || "",
      village: profile?.village || "",
      mandal: profile?.mandal || "",
      pincode: profile?.pincode || "",
    });

    if (!isCloud) {
      const local = readLocalShop(ownerId);
      setShop(local);
      setItems(local?.shop_products ?? []);
      setForm(local ? shopToForm(local) : prefill());
      setEditing(!local);
      setLoading(false);
      return;
    }

    (async () => {
      try {
        const existing = await fetchMyShop(ownerId);
        if (cancelled) return;
        if (existing) {
          const rows = await fetchShopProducts(existing.id);
          if (cancelled) return;
          setShop(existing);
          setItems(rows);
          setForm(shopToForm(existing));
          setEditing(false);
        } else {
          setShop(null);
          setItems([]);
          setForm(prefill());
          setEditing(true);
        }
      } catch (e) {
        console.error(e);
        if (!cancelled) toast.error(t("syncFailed"));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, authReady, isCloud, ownerId]);

  function patchForm(patch: Partial<ShopForm>) {
    setForm((prev) => ({ ...prev, ...patch }));
    if (errors.length) setErrors((prev) => prev.filter((k) => !(k in patch)));
  }

  async function handleSaveShop(e: React.FormEvent) {
    e.preventDefault();
    const errs = shopFormErrors(form);
    if (errs.length) {
      setErrors(errs);
      toast.error(t("fillShopRequired"));
      return;
    }
    setErrors([]);
    setSaving(true);
    try {
      const input = toShopInput(form);
      if (isCloud) {
        const saved = await saveShop(ownerId, input, shop?.id);
        if (!shop && items.length > 0) {
          for (const row of items) await upsertShopProduct(saved.id, row.product_id, row.price, row.stock);
          const fresh = await fetchShopProducts(saved.id);
          setItems(fresh);
        }
        setShop(saved);
      } else {
        const saved = saveLocalShop(ownerId, input);
        if (!shop && items.length > 0) {
          let updated = saved.shop_products;
          for (const row of items) updated = upsertLocalShopProduct(ownerId, row.product_id, row.price, row.stock);
          setItems(updated);
        }
        setShop(saved);
      }
      setEditing(false);
      void queryClient.invalidateQueries({ queryKey: ["public-shops"] });
      toast.success(t("shopSaved"));
    } catch (err) {
      console.error(err);
      toast.error(t("syncFailed"));
    } finally {
      setSaving(false);
    }
  }

  async function handleUpsertProduct(productId: string, price: number, stock: number) {
    if (!shop) {
      setItems((prev) => {
        const idx = prev.findIndex((i) => i.product_id === productId);
        const row: InventoryRow = { id: `draft-${productId}`, product_id: productId, price, stock };
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = row;
          return next;
        }
        return [row, ...prev];
      });
      return;
    }
    setSaving(true);
    try {
      if (isCloud) {
        await upsertShopProduct(shop.id, productId, price, stock);
        setItems(await fetchShopProducts(shop.id));
      } else {
        setItems(upsertLocalShopProduct(ownerId, productId, price, stock));
      }
      void queryClient.invalidateQueries({ queryKey: ["public-shops"] });
    } catch (err) {
      console.error(err);
      toast.error(t("syncFailed"));
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteProduct(id: string) {
    if (!shop) {
      setItems((prev) => prev.filter((i) => i.id !== id));
      return;
    }
    setSaving(true);
    try {
      if (isCloud) {
        await deleteShopProduct(id);
        setItems((prev) => prev.filter((i) => i.id !== id));
      } else {
        setItems(deleteLocalShopProduct(ownerId, id));
      }
      void queryClient.invalidateQueries({ queryKey: ["public-shops"] });
    } catch (err) {
      console.error(err);
      toast.error(t("syncFailed"));
    } finally {
      setSaving(false);
    }
  }

  if (!hydrated || !authReady || loading) {
    return <div className="mx-auto max-w-4xl px-4 py-16 text-center text-muted-foreground">{t("loading")}</div>;
  }

  const address = shop ? [shop.street, shop.village, shop.mandal, shop.district, `${shop.state} - ${shop.pincode}`].filter(Boolean).join(", ") : "";

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-6 md:py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-primary">{shop ? shop.name : t("shopSetupTitle")}</h1>
          <p className="mt-1 text-muted-foreground">{t("shopSetupSub")}</p>
        </div>
        <RoleToggle variant="card" className="w-full sm:w-auto sm:min-w-[260px]" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-primary-soft px-4 py-3 text-sm">
        <div className="flex items-center gap-2 font-semibold text-primary">
          {isCloud ? <Cloud className="size-4 shrink-0" /> : <HardDrive className="size-4 shrink-0" />}
          <span>
            {isCloud
              ? t("savedToAccount")
              : tb({
                  en: "Saved in this browser. Sign in with an email or Google account to publish your shop to buyers on every device.",
                  te: "ఈ బ్రౌజర్‌లో సేవ్ అవుతుంది. అన్ని ఫోన్లలోని రైతులకు చూపించడానికి ఈమెయిల్ లేదా Google తో లాగిన్ అవ్వండి.",
                })}
          </span>
        </div>
        {!isCloud && (
          <Button
            asChild
            size="sm"
            variant="outline"
            onClick={() => window.sessionStorage.setItem(POST_AUTH_KEY, "/seller")}
          >
            <Link to="/auth">{t("signIn")}</Link>
          </Button>
        )}
      </div>

      {shop && !editing ? (
        <section className="rounded-3xl border border-border bg-card p-5 shadow-card md:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-success-soft px-3 py-1 text-xs font-bold text-success">
                <Store className="size-3.5" /> {t("sellerMode")}
              </div>
              <h2 className="mt-2 font-display text-2xl font-extrabold">{shop.name}</h2>
              <p className="text-muted-foreground">{shop.owner_name}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setEditing(true)}>
                <Edit3 className="size-4" /> {t("editShop")}
              </Button>
              <Button asChild size="sm" variant="soft">
                <Link to="/sellers">{t("viewSellers")}</Link>
              </Button>
            </div>
          </div>
          <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <p className="flex items-start gap-2"><MapPin className="mt-0.5 size-4 shrink-0 text-primary" /><span>{address}</span></p>
            <p className="flex items-center gap-2"><Phone className="size-4 shrink-0 text-primary" /><span>+91 {shop.phone}</span></p>
            {shop.hours && <p className="flex items-center gap-2"><Clock className="size-4 shrink-0 text-primary" /><span>{shop.hours}</span></p>}
            <p className="flex items-center gap-2">
              <Truck className="size-4 shrink-0 text-primary" />
              <span>{shop.delivery_km > 0 ? `${t("homeDeliveryUpTo")} ${shop.delivery_km} ${t("km")}` : t("pickupOnly")}</span>
            </p>
            {shop.license && <p className="flex items-center gap-2"><ShieldCheck className="size-4 shrink-0 text-primary" /><span>{t("license")}: {shop.license}</span></p>}
          </div>
          {shop.description && <p className="mt-3 rounded-2xl bg-muted/60 p-3 text-sm">{shop.description}</p>}
        </section>
      ) : (
        <form onSubmit={handleSaveShop} className="space-y-6">
          <section className="rounded-3xl border border-border bg-card p-5 shadow-card md:p-6">
            <h2 className="font-display text-2xl font-extrabold text-primary">{shop ? t("editShop") : t("shopSetupTitle")}</h2>
            <p className="mb-4 mt-1 text-sm text-muted-foreground">{t("fillShopRequired")}</p>
            <ShopFormFields form={form} errors={errors} onChange={patchForm} />
            {errors.length > 0 && <p role="alert" className="mt-4 rounded-xl bg-destructive-soft p-3 text-sm font-semibold text-destructive">{t("fillShopRequired")}</p>}
            {shop && (
              <div className="mt-5 flex flex-wrap gap-2">
                <Button type="submit" size="touch" disabled={saving}><Save /> {saving ? t("loading") : t("saveShop")}</Button>
                <Button type="button" variant="outline" size="touch" onClick={() => { setForm(shopToForm(shop)); setErrors([]); setEditing(false); }}>{t("cancel")}</Button>
              </div>
            )}
          </section>

          {!shop && (
            <>
              <ShopInventoryPanel items={items} busy={saving} onUpsert={handleUpsertProduct} onDelete={handleDeleteProduct} />
              <Button type="submit" size="xl" disabled={saving} className="w-full">
                <Save /> {saving ? t("loading") : t("saveShop")}
              </Button>
            </>
          )}
        </form>
      )}

      {shop && <ShopInventoryPanel items={items} busy={saving} onUpsert={handleUpsertProduct} onDelete={handleDeleteProduct} />}
    </div>
  );
}