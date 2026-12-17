import { Suspense } from "react";
import Link from "next/link";
import { LayoutDashboard, Package, ShoppingCart, Users } from "lucide-react";
import { requireAdmin } from "@/lib/auth";

export const instant = false;

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<div className="admin-loading">Checking administrator access…</div>}><AdminArea>{children}</AdminArea></Suspense>;
}

async function AdminArea({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return <div className="admin-shell"><aside className="admin-sidebar"><Link className="brand admin-brand" href="/admin"><span className="brand-icon">d<span>·</span></span><span>DIZI<small>ADMIN</small></span></Link><span className="admin-nav-label">STORE MANAGEMENT</span><nav><Link href="/admin"><LayoutDashboard size={16}/>Overview</Link><Link href="/admin/orders"><ShoppingCart size={16}/>Orders</Link><Link href="/admin/products"><Package size={16}/>Products</Link><Link href="/admin/customers"><Users size={16}/>Customers</Link></nav><Link className="view-store" href="/">← View store</Link></aside><div className="admin-main"><header className="admin-topbar"><span>Store control center</span><span>Restricted administrator access</span></header>{children}</div></div>;
}
