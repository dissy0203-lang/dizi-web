import type { Metadata } from "next";
import { getProducts } from "@/lib/products";
import { ShopBrowser } from "@/components/shop-browser";
export const instant = false;
export const metadata: Metadata={title:"Shop Dizi Keychains",description:"Explore designer digital keychains in signature colors, metal and acrylic."};
export default async function ShopPage(){const products=await getProducts();return <main className="container interior-page"><div className="eyebrow">THE DIZI COLLECTION</div><div className="page-title-row"><div><h1>Shop <em>keychains.</em></h1><p>Find the color, finish and little detail that feels like you.</p></div><span className="page-count">{products.length} designs</span></div><ShopBrowser products={products}/></main>}
