import { Suspense } from "react";
import Link from "next/link";
import { CheckCircle2, PackageCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { formatPrice } from "@/lib/money";

export const instant = false;

export default function OrderSuccess({ params }: { params: Promise<{ orderNumber: string }> }) {
  return <Suspense fallback={<main className="success-page container"><p>Loading your order…</p></main>}><OrderSuccessContent params={params} /></Suspense>;
}

async function OrderSuccessContent({ params }: { params: Promise<{ orderNumber: string }> }) {
  const { orderNumber } = await params;
  const client = await createClient();
  const { data } = client
    ? await client.from("orders").select("order_number,total_amount,payment_status,status").eq("order_number", orderNumber).maybeSingle()
    : { data: null };

  return <main className="success-page container"><div className="success-icon"><CheckCircle2/></div><div className="eyebrow">ORDER RECEIVED</div><h1>Thanks for your <em>order.</em></h1><p>Your order number is <strong>{orderNumber}</strong>. We have saved your order details.</p>{data && <div className="success-card"><PackageCheck/><span>{data.status} · {data.payment_status}</span><b>{formatPrice(Number(data.total_amount))}</b></div>}<p className="muted-note">Payment is pending in demo mode. This confirmation does not mean that a payment was collected.</p><Link className="button button-dark" href="/account">View my account</Link></main>;
}
