import { Suspense } from "react";
import Link from "next/link";
import { LogOut, Package } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { formatPrice } from "@/lib/money";
import { logout } from "@/app/actions/auth";

export const instant = false;

type ReceiptLine = { order_id: string; product_name: string; selected_color: string; custom_text: string | null; quantity: number; unit_price: number };

export default function AccountPage() {
  return <Suspense fallback={<main className="container interior-page"><p>Loading your account…</p></main>}><AccountContent /></Suspense>;
}

async function AccountContent() {
  const { user, supabase } = await requireUser();
  const [{ data: profile }, { data: orders }] = await Promise.all([
    supabase.from("profiles").select("full_name,email,avatar_url,role").eq("id", user.id).maybeSingle(),
    supabase.from("orders").select("id,order_number,total_amount,status,payment_status,created_at").eq("user_id", user.id).order("created_at", { ascending: false }),
  ]);
  const orderIds = (orders ?? []).map((order) => order.id);
  const { data: items } = orderIds.length
    ? await supabase.from("order_items").select("order_id,product_name,selected_color,custom_text,quantity,unit_price").in("order_id", orderIds)
    : { data: [] as ReceiptLine[] };
  const receiptItems = new Map<string, ReceiptLine[]>();
  for (const item of (items ?? []) as ReceiptLine[]) {
    const lines = receiptItems.get(item.order_id) ?? [];
    lines.push(item);
    receiptItems.set(item.order_id, lines);
  }

  return <main className="container interior-page"><div className="eyebrow">YOUR DIZI ACCOUNT</div><div className="account-title"><div><h1>Hey, {profile?.full_name || user.email?.split("@")[0] || "there"}.</h1><p>{user.email}</p></div><form action={logout}><button className="button button-outline"><LogOut size={15}/> Sign out</button></form></div>{profile?.role === "admin" && <Link className="admin-link" href="/admin">Open admin dashboard →</Link>}<section className="account-orders"><div className="section-heading"><h2><Package size={20}/> Order history</h2></div>{orders?.length ? orders.map((order) => <article className="account-order" key={order.id}><div className="order-row"><div><b>{order.order_number}</b><span>{new Date(order.created_at).toLocaleDateString("en-IN")}</span></div><span className={`status-pill ${order.status}`}>{order.status}</span><b>{formatPrice(Number(order.total_amount))}</b></div><div className="receipt-lines">{(receiptItems.get(order.id) ?? []).map((item, index) => <div key={`${order.id}-${index}`}><span>{item.product_name} · {item.selected_color}{item.custom_text ? ` · “${item.custom_text}”` : ""} × {item.quantity}</span><strong>{formatPrice(Number(item.unit_price) * item.quantity)}</strong></div>)}<small>Payment: {order.payment_status}</small></div></article>) : <div className="empty-results"><p>No orders yet.</p><Link className="underlink" href="/shop">Explore the collection →</Link></div>}</section></main>;
}
