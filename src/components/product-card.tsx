"use client";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/lib/catalog";
import { formatPrice } from "@/lib/money";
import { useCart } from "@/lib/cart";

export function ProductCard({ product }: { product: Product }) {
  const add = useCart((s)=>s.add);
  return <article className="product-card"><Link className="product-image" href={`/product/${product.slug}`}><Image src={product.image_url} alt={product.name} fill sizes="(max-width:650px) 48vw, (max-width:1000px) 32vw, 24vw"/><span className="product-tag">{product.is_featured?"DIZI FAVORITE":product.category.toUpperCase()}</span><span className="product-arrow"><ArrowUpRight size={16}/></span></Link><div className="product-card-body"><Link href={`/product/${product.slug}`}><h3>{product.name}</h3><p>{product.material}</p></Link><div className="product-card-foot"><div><strong>{formatPrice(product.price)}</strong>{product.compare_at_price&&<del>{formatPrice(product.compare_at_price)}</del>}</div><button className="add-small" onClick={()=>{add(product);toast.success(`${product.name} added to bag`)}} aria-label={`Add ${product.name} to bag`}><ShoppingBag size={16}/></button></div></div></article>;
}
