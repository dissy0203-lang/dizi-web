import { createClient } from "@/lib/supabase/server";
import { demoProducts } from "@/lib/catalog";
import { AdminProductManager } from "@/components/admin-product-manager";
export default async function AdminProducts(){const s=await createClient();const {data}=s?await s.from("products").select("*").order("created_at",{ascending:false}):{data:null};return <main className="admin-content">{!s&&<p className="setup-banner">Product editing is disabled until Supabase is configured.</p>}<div className="admin-page-head"><div><span className="eyebrow">CATALOG & INVENTORY</span><h1>Products</h1><p>Manage listings, pricing and stock.</p></div></div><AdminProductManager products={data?.length?data:demoProducts}/></main>}
