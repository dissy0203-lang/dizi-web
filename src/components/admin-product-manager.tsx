"use client";

import { useState } from "react";
import { toast } from "sonner";
import type { Product } from "@/lib/catalog";
import { saveProduct, deleteProduct } from "@/app/admin/actions";
import { formatPrice } from "@/lib/money";
import { createClient } from "@/lib/supabase/client";

const blank = { name: "", slug: "", description: "", price: 450, compare_at_price: null as number | null, category: "Signature", stock: 10, material: "Aluminum + acrylic", default_color: "#a3ff4f", colors: [{ name: "Lime", hex: "#a3ff4f", metalness: .4, roughness: .3 }], image_url: "/products/dizi-lime.jpg", is_featured: false, is_active: true };

export function AdminProductManager({ products }: { products: Product[] }) {
  const [editing, setEditing] = useState<Product | null>(null);
  const [data, setData] = useState({ ...blank });
  const [colorsText, setColorsText] = useState(JSON.stringify(blank.colors, null, 2));
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);

  function start(product?: Product) {
    const values = product ? { name: product.name, slug: product.slug, description: product.description, price: product.price, compare_at_price: product.compare_at_price, category: product.category, stock: product.stock, material: product.material, default_color: product.default_color, colors: product.colors, image_url: product.image_url, is_featured: product.is_featured, is_active: product.is_active } : { ...blank };
    setEditing(product ?? null);
    setData(values);
    setColorsText(JSON.stringify(values.colors, null, 2));
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    let colors: unknown;
    try { colors = JSON.parse(colorsText); }
    catch { toast.error("Colors must be valid JSON"); return; }
    setBusy(true);
    const result = await saveProduct(editing?.id ?? null, { ...data, colors });
    setBusy(false);
    if (result.error) { toast.error(result.error); return; }
    toast.success("Product saved");
    start();
    window.location.reload();
  }

  async function uploadImage(file: File | undefined) {
    if (!file) return;
    if (!(["image/jpeg", "image/png", "image/webp"].includes(file.type)) || file.size > 5 * 1024 * 1024) {
      toast.error("Choose a JPG, PNG or WebP image up to 5 MB");
      return;
    }
    const supabase = createClient();
    if (!supabase) { toast.error("Configure Supabase before uploading images"); return; }
    setUploading(true);
    const safeName = file.name.toLowerCase().replace(/[^a-z0-9.-]/g, "-");
    const { data: uploaded, error } = await supabase.storage.from("product-images").upload(`${Date.now()}-${safeName}`, file, { contentType: file.type, upsert: false });
    setUploading(false);
    if (error) { toast.error(error.message); return; }
    setData((previous) => ({ ...previous, image_url: supabase.storage.from("product-images").getPublicUrl(uploaded.path).data.publicUrl }));
    toast.success("Product image uploaded");
  }

  return <><div className="admin-toolbar"><p>{products.length} listed keychains</p><button className="button button-dark" onClick={() => start()}>＋ Add keychain</button></div><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>PRODUCT</th><th>PRICE</th><th>STOCK</th><th>STATUS</th><th/></tr></thead><tbody>{products.map((product) => <tr key={product.id}><td><b>{product.name}</b><small>{product.slug}</small></td><td>{formatPrice(product.price)}</td><td>{product.stock}</td><td>{product.is_active ? "Active" : "Hidden"}</td><td className="table-actions"><button onClick={() => start(product)}>Edit</button><button onClick={async () => { if (!confirm(`Hide ${product.name} from the storefront?`)) return; const result = await deleteProduct(product.id); if (result.error) { toast.error(result.error); return; } toast.success("Product hidden"); window.location.reload(); }}>Hide</button></td></tr>)}</tbody></table>{!products.length && <p className="admin-empty">No keychains yet. Add your first product.</p>}</div>{(editing !== null || data.name) && <div className="modal-backdrop" onClick={() => start()}><form className="admin-modal" onSubmit={save} onClick={(event) => event.stopPropagation()}><h2>{editing ? "Edit keychain" : "Add keychain"}</h2><div className="admin-form-grid">{(["name", "slug", "price", "compare_at_price", "category", "stock", "material", "default_color", "image_url"] as const).map((field) => <label key={field}>{field.replaceAll("_", " ")}<input value={data[field] ?? ""} type={field.includes("price") || field === "stock" ? "number" : "text"} onChange={(event) => setData({ ...data, [field]: field.includes("price") || field === "stock" ? (event.target.value === "" ? null : Number(event.target.value)) : event.target.value })}/></label>)}<label className="field-wide">Product colors JSON<textarea rows={7} value={colorsText} onChange={(event) => setColorsText(event.target.value)} spellCheck={false}/><small>Each color uses name, hex, metalness and roughness.</small></label><label className="field-wide">Upload image (JPG, PNG or WebP · max 5 MB)<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => void uploadImage(event.target.files?.[0])} disabled={uploading}/>{uploading && <small>Uploading image…</small>}</label><label className="field-wide">Description<textarea value={data.description} onChange={(event) => setData({ ...data, description: event.target.value })}/></label><label><input type="checkbox" checked={data.is_featured} onChange={(event) => setData({ ...data, is_featured: event.target.checked })}/> Featured</label><label><input type="checkbox" checked={data.is_active} onChange={(event) => setData({ ...data, is_active: event.target.checked })}/> Active</label></div><div className="modal-actions"><button type="button" className="button button-outline" onClick={() => start()}>Cancel</button><button disabled={busy || uploading} className="button button-dark">{busy ? "Saving…" : "Save product"}</button></div></form></div>}</>;
}
