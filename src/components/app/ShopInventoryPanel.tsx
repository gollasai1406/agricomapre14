import { useState } from "react";
import { Ban, PackagePlus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AvailabilityBadge } from "./AvailabilityBadge";
import { getProduct, products } from "@/lib/data";
import { formatINR } from "@/lib/pricing";
import { isInventoryValid } from "@/lib/shop";
import { useApp } from "@/lib/app-context";

export type InventoryRow = {
  id: string;
  product_id: string;
  price: number;
  stock: number;
};

type Props = {
  items: InventoryRow[];
  busy?: boolean;
  onUpsert: (productId: string, price: number, stock: number) => Promise<void> | void;
  onDelete: (id: string) => Promise<void> | void;
};

export function ShopInventoryPanel({ items, busy, onUpsert, onDelete }: Props) {
  const { t, tb } = useApp();
  const [productId, setProductId] = useState(products[0]!.id);
  const [priceText, setPriceText] = useState(String(products[0]!.mrp));
  const [stockText, setStockText] = useState("50");
  const [formErr, setFormErr] = useState("");
  const [edits, setEdits] = useState<Record<string, { price: string; stock: string }>>({});

  function pickProduct(id: string) {
    setProductId(id);
    const existing = items.find((i) => i.product_id === id);
    const p = getProduct(id);
    setPriceText(String(existing?.price ?? p?.mrp ?? ""));
    setStockText(String(existing?.stock ?? 50));
    setFormErr("");
  }

  async function handleAdd() {
    const price = Number(priceText);
    const stock = Number(stockText);
    if (!isInventoryValid(price, stock)) {
      setFormErr(t("invalidInventory"));
      return;
    }
    setFormErr("");
    await onUpsert(productId, price, stock);
    toast.success(t("productSaved"));
  }

  async function handleRowSave(row: InventoryRow) {
    const draft = edits[row.id];
    const price = Number(draft?.price ?? row.price);
    const stock = Number(draft?.stock ?? row.stock);
    if (!isInventoryValid(price, stock)) {
      toast.error(t("invalidInventory"));
      return;
    }
    await onUpsert(row.product_id, price, stock);
    setEdits((prev) => {
      const next = { ...prev };
      delete next[row.id];
      return next;
    });
    toast.success(t("productSaved"));
  }

  async function handleMarkOut(row: InventoryRow) {
    await onUpsert(row.product_id, row.price, 0);
    setEdits((prev) => {
      const next = { ...prev };
      delete next[row.id];
      return next;
    });
    toast.success(t("productSaved"));
  }

  return (
    <section className="rounded-3xl border border-border bg-card p-5 shadow-card md:p-6">
      <h2 className="font-display text-2xl font-extrabold text-primary">{t("inventory")}</h2>
      <p className="mt-1 text-muted-foreground">{t("inventorySub")}</p>

      <div className="mt-4 grid gap-3 rounded-2xl bg-muted/60 p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_auto] lg:items-end">
        <div className="min-w-0">
          <Label htmlFor="inv-product" className="text-sm font-bold">{t("chooseProduct")}</Label>
          <select
            id="inv-product"
            value={productId}
            onChange={(e) => pickProduct(e.target.value)}
            className="mt-1.5 flex h-12 w-full rounded-xl border border-input bg-background px-3 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {tb(p.name)} ({tb(p.pack)} · MRP {formatINR(p.mrp)})
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="inv-price" className="text-sm font-bold">{t("yourPrice")}</Label>
          <Input
            id="inv-price"
            type="number"
            min={1}
            max={999999}
            step="0.5"
            value={priceText}
            onChange={(e) => setPriceText(e.target.value)}
            className="mt-1.5 h-12 rounded-xl bg-background text-base"
          />
        </div>
        <div>
          <Label htmlFor="inv-stock" className="text-sm font-bold">{t("stockQty")}</Label>
          <Input
            id="inv-stock"
            type="number"
            min={0}
            max={1000000}
            step={1}
            value={stockText}
            onChange={(e) => setStockText(e.target.value)}
            className="mt-1.5 h-12 rounded-xl bg-background text-base"
          />
        </div>
        <Button type="button" size="touch" disabled={busy} onClick={() => void handleAdd()} className="w-full lg:w-auto">
          <PackagePlus /> {t("addProduct")}
        </Button>
      </div>

      {formErr && <p role="alert" className="mt-3 rounded-xl bg-destructive-soft p-3 text-sm font-semibold text-destructive">{formErr}</p>}

      {items.length === 0 ? (
        <p className="mt-4 rounded-2xl border border-dashed border-border p-5 text-center text-muted-foreground">{t("noInventory")}</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {items.map((row) => {
            const p = getProduct(row.product_id);
            const draft = edits[row.id];
            const pVal = draft?.price ?? String(row.price);
            const sVal = draft?.stock ?? String(row.stock);
            const dirty = draft !== undefined && (draft.price !== String(row.price) || draft.stock !== String(row.stock));
            return (
              <li key={row.id} className="rounded-2xl border border-border bg-background p-4">
                <div className="flex flex-wrap items-start gap-3">
                  {p && <img src={p.image} alt="" className="size-14 shrink-0 rounded-xl object-cover" width={56} height={56} />}
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-lg font-bold leading-snug">{p ? tb(p.name) : row.product_id}</p>
                    {p && <p className="text-sm text-muted-foreground">{tb(p.pack)} · MRP {formatINR(p.mrp)}</p>}
                    <AvailabilityBadge stock={row.stock} className="mt-1.5" />
                  </div>
                  <p className="font-display text-xl font-extrabold text-primary">{formatINR(row.price)}</p>
                </div>
                <div className="mt-3 flex flex-wrap items-end gap-2">
                  <div className="w-28">
                    <Label htmlFor={`p-${row.id}`} className="text-xs text-muted-foreground">{t("yourPrice")}</Label>
                    <Input
                      id={`p-${row.id}`}
                      type="number"
                      min={1}
                      step="0.5"
                      value={pVal}
                      onChange={(e) => setEdits((prev) => ({ ...prev, [row.id]: { price: e.target.value, stock: sVal } }))}
                      className="mt-1 h-10 rounded-xl"
                    />
                  </div>
                  <div className="w-28">
                    <Label htmlFor={`s-${row.id}`} className="text-xs text-muted-foreground">{t("stockQty")}</Label>
                    <Input
                      id={`s-${row.id}`}
                      type="number"
                      min={0}
                      step={1}
                      value={sVal}
                      onChange={(e) => setEdits((prev) => ({ ...prev, [row.id]: { price: pVal, stock: e.target.value } }))}
                      className="mt-1 h-10 rounded-xl"
                    />
                  </div>
                  {dirty && (
                    <Button type="button" size="sm" className="h-10" disabled={busy} onClick={() => void handleRowSave(row)}>
                      <Save className="size-4" /> {t("saveChange")}
                    </Button>
                  )}
                  {row.stock > 0 && (
                    <Button type="button" size="sm" variant="outline" className="h-10" disabled={busy} onClick={() => void handleMarkOut(row)}>
                      <Ban className="size-4" /> {t("markOut")}
                    </Button>
                  )}
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="ml-auto h-10 text-destructive hover:bg-destructive-soft hover:text-destructive"
                    disabled={busy}
                    onClick={() => void onDelete(row.id)}
                  >
                    <Trash2 className="size-4" /> {t("remove")}
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}