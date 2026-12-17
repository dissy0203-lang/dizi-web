"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { updateOrderStatus } from "@/app/admin/actions";
import { formatPrice } from "@/lib/money";

type OrderItem = { product_name: string; selected_color: string; custom_text: string | null; quantity: number; unit_price: number };
type Address = { address?: string; city?: string; state?: string; pincode?: string; country?: string; phone?: string };
type Order = { id: string; order_number: string; customer_name: string; customer_email: string; total_amount: number; status: string; payment_status: string; created_at: string; shipping_address: Address; order_items: OrderItem[] };
const statuses = ["pending", "processing", "shipped", "delivered", "cancelled"];

export function AdminOrders({ orders }: { orders: Order[] }) {
  const [rows, setRows] = useState(orders);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState<Order | null>(null);
  const visible = useMemo(() => rows.filter((order) => (filter === "all" || order.status === filter) && `${order.order_number} ${order.customer_name} ${order.customer_email}`.toLowerCase().includes(query.toLowerCase())), [rows, query, filter]);

  async function changeStatus(id: string, status: string) {
    const previous = rows.find((order) => order.id === id)?.status;
    setRows((items) => items.map((order) => order.id === id ? { ...order, status } : order));
    const result = await updateOrderStatus(id, status);
    if (result.error) {
      if (previous) setRows((items) => items.map((order) => order.id === id ? { ...order, status: previous } : order));
      toast.error(result.error);
      return;
    }
    toast.success("Order status updated");
  }

  return <><div className="admin-filters"><input aria-label="Search orders" placeholder="Search order or customer" value={query} onChange={(event) => setQuery(event.target.value)}/><select aria-label="Filter order status" value={filter} onChange={(event) => setFilter(event.target.value)}><option value="all">All statuses</option>{statuses.map((status) => <option key={status} value={status}>{status}</option>)}</select><span>{visible.length} orders</span></div><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>ORDER</th><th>CUSTOMER</th><th>TOTAL</th><th>PAYMENT</th><th>STATUS</th><th/></tr></thead><tbody>{visible.map((order) => <tr key={order.id}><td><b>{order.order_number}</b><small>{new Date(order.created_at).toLocaleDateString("en-IN")}</small></td><td>{order.customer_name}<small>{order.customer_email}</small></td><td>{formatPrice(Number(order.total_amount))}</td><td>{order.payment_status}</td><td><select aria-label={`Status for ${order.order_number}`} value={order.status} onChange={(event) => void changeStatus(order.id, event.target.value)}>{statuses.map((status) => <option key={status} value={status}>{status}</option>)}</select></td><td><button className="table-link" onClick={() => setSelected(order)}>Details</button></td></tr>)}</tbody></table>{!visible.length && <p className="admin-empty">No matching orders.</p>}</div>{selected && <div className="modal-backdrop" onClick={() => setSelected(null)}><section className="admin-modal order-detail-modal" role="dialog" aria-modal="true" aria-labelledby="order-detail-title" onClick={(event) => event.stopPropagation()}><button className="modal-close" aria-label="Close order details" onClick={() => setSelected(null)}>×</button><span className="eyebrow">ORDER DETAILS</span><h2 id="order-detail-title">{selected.order_number}</h2><p>{selected.customer_name} · {selected.customer_email}</p><p>{selected.shipping_address.address}<br/>{selected.shipping_address.city}, {selected.shipping_address.state} {selected.shipping_address.pincode}<br/>{selected.shipping_address.country} · {selected.shipping_address.phone}</p><div className="order-detail-items">{(selected.order_items ?? []).map((item, index) => <div key={`${selected.id}-${index}`}><span>{item.product_name} · {item.selected_color}{item.custom_text ? ` · “${item.custom_text}”` : ""} × {item.quantity}</span><b>{formatPrice(Number(item.unit_price) * item.quantity)}</b></div>)}</div><div className="order-detail-total"><span>{selected.payment_status} · {selected.status}</span><strong>{formatPrice(Number(selected.total_amount))}</strong></div></section></div>}</>;
}
