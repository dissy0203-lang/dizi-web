import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getProduct, getProducts } from "@/lib/products";
import { ProductDetail } from "@/components/product-detail";
import { ProductCard } from "@/components/product-card";
import { Reviews } from "@/components/reviews";
import { createClient } from "@/lib/supabase/server";

export const instant = false;

type Review = { id: string; rating: number; comment: string; created_at: string; profiles: { full_name: string | null } | null };

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  return { title: product?.name ?? "Keychain", description: product?.description };
}

export default function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  return <Suspense fallback={<main className="container interior-page"><p>Loading this design…</p></main>}><ProductContent params={params} /></Suspense>;
}

async function ProductContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();
  const allProducts = await getProducts();
  const related = allProducts.filter((item) => item.id !== product.id).slice(0, 3);
  const client = await createClient();
  const { data } = client && !product.id.startsWith("demo-")
    ? await client.from("reviews").select("id,rating,comment,created_at,profiles(full_name)").eq("product_id", product.id).order("created_at", { ascending: false })
    : { data: [] as Review[] };
  const reviews = (data ?? []) as Review[];

  return <><ProductDetail product={product}/><Reviews productId={product.id} reviews={reviews}/><section className="container section related-section"><div className="section-heading"><div><div className="eyebrow">KEEP EXPLORING</div><h2>You might also <em>like.</em></h2></div></div><div className="product-grid">{related.map((item) => <ProductCard key={item.id} product={item}/>)}</div></section></>;
}
