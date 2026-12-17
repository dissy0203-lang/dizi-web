import Link from "next/link";
import { ArrowUpRight, IndianRupee, Package, ShoppingBag, TriangleAlert } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { RevenueChart } from "@/components/revenue-chart";
import { formatPrice } from "@/lib/money";

type Metrics = { total_orders: number; total_revenue: number; active_products: number; low_stock: number };

export default async function AdminDashboard() {
  const supabase = await createClient();
  const [metricsResult, historyResult, ordersResult] = supabase
    ? await Promise.all([
      supabase.rpc("admin_dashboard_metrics"),
      supabase.rpc("admin_revenue_history", { p_days: 14 }),
      supabase.from("orders").select("id,order_number,total_amount,customer_name,created_at").order("created_at", { ascending: false }).limit(6),
    ])
    : [{ data: null }, { data: null }, { data: null }];
  const metrics = ((metricsResult.data ?? []) as Metrics[])[0] ?? { total_orders: 0, total_revenue: 0, active_products: 0, low_stock: 0 };
  const chart = ((historyResult.data ?? []) as { day: string; revenue: number }[]).map((item) => ({ day: new Date(`${item.day}T12:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short" }), revenue: Number(item.revenue) }));
  const orders = ordersResult.data ?? [];

  return <main className="admin-content">{!supabase && <p className="setup-banner">Configure Supabase and run the schema to enable live admin data.</p>}<div className="admin-page-head"><div><span className="eyebrow">STORE SNAPSHOT</span><h1>Overview</h1><p>Here’s how Dizi is doing today.</p></div><Link className="admin-view-link" href="/shop">View shop <ArrowUpRight size={14}/></Link></div><div className="kpi-grid"><div className="kpi-card"><span><IndianRupee/>Revenue</span><strong>{formatPrice(Number(metrics.total_revenue))}</strong><small>Paid orders only</small></div><div className="kpi-card"><span><ShoppingBag/>Orders</span><strong>{Number(metrics.total_orders)}</strong><small>All submitted orders</small></div><div className="kpi-card"><span><Package/>Active products</span><strong>{Number(metrics.active_products)}</strong><small>Published listings</small></div><div className="kpi-card"><span><TriangleAlert/>Low stock</span><strong>{Number(metrics.low_stock)}</strong><small>Below 5 units</small></div></div><div className="admin-dashboard-grid"><section className="admin-panel"><div className="panel-heading"><div><h2>Revenue activity</h2><p>Last 14 days · INR</p></div></div><RevenueChart data={chart}/></section><section className="admin-panel recent-panel"><div className="panel-heading"><div><h2>Recent orders</h2><p>Latest customer activity</p></div><Link href="/admin/orders">All orders →</Link></div>{orders.map((order) => <div className="recent-order" key={order.id}><div><b>{order.customer_name}</b><span>{order.order_number}</span></div><strong>{formatPrice(Number(order.total_amount))}</strong></div>)}</section></div></main>;
}
