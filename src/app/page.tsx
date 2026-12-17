import Link from "next/link";
import { ArrowRight, BadgeCheck, Box, ShieldCheck, Sparkles, Truck } from "lucide-react";
import { ThreeKeychain } from "@/components/three-keychain";
import { Reveal } from "@/components/motion-section";
import { ProductCard } from "@/components/product-card";
import { getProducts } from "@/lib/products";

export const instant = false;

export default async function Home() {
  const products = await getProducts();
  const featured = products.filter((product) => product.is_featured).slice(0, 4);
  return <>
    <section className="hero container" id="home"><div className="hero-copy"><div className="eyebrow"><span className="live-dot"/> DESIGNED TO GO WITH YOU</div><h1>A little object.<br/><em>A big hello.</em></h1><p>Digital keychains with personality. Pick a finish and carry a tiny screen with playful animations and customizable text.</p><div className="hero-actions"><Link className="button button-dark" href="/shop">Shop keychains <ArrowRight size={15}/></Link><Link className="button button-outline" href="#how">See how it works</Link></div><div className="hero-proof"><span><ShieldCheck size={15}/> Owner-controlled settings</span><span><Truck size={15}/> Tracked delivery</span></div></div><div className="hero-visual"><div className="hero-glow"/><ThreeKeychain/><div className="floating-chip chip-top"><Sparkles size={15}/> Your display, your style</div><div className="floating-chip chip-bottom"><span className="color-dot lime"/> Crafted for everyday carry <span className="chip-check">✓</span></div><div className="hero-serial">DIZI / SERIES 01</div></div></section>
    <section className="trust-row"><div><BadgeCheck/><span>Thoughtful design</span></div><div><ShieldCheck/><span>Private by design</span></div><div><Box/><span>Made to keep</span></div><div><Truck/><span>Tracked delivery</span></div></section>
    <section className="section container" id="shop"><div className="section-heading"><div><div className="eyebrow">THE DIZI COLLECTION</div><h2>Find your <em>everyday plus-one.</em></h2></div><Link href="/shop" className="underlink">View all designs <ArrowRight size={15}/></Link></div><div className="product-grid">{(featured.length ? featured : products.slice(0,4)).map((product) => <Reveal className="product-reveal" key={product.id}><ProductCard product={product}/></Reveal>)}</div></section>
    <section className="how-section" id="how"><div className="container how-inner"><Reveal><div className="eyebrow">MEET YOUR NEW EVERYDAY CARRY</div><h2>A tiny screen with<br/><em>a lot of character.</em></h2><p>Choose a finish, enjoy the built-in animations, and make the display feel like yours.</p><Link className="button button-light" href="/shop">Pick your Dizi <ArrowRight size={15}/></Link></Reveal><div className="steps"><Reveal><span>01</span><div><h3>Choose a finish</h3><p>Pick the color and material that fits your everyday carry.</p></div></Reveal><Reveal><span>02</span><div><h3>Make it yours</h3><p>Set a display name, theme and animation for your keychain.</p></div></Reveal><Reveal><span>03</span><div><h3>Clip it and go</h3><p>A small, colorful accessory with a screen that brings a little motion to your keys.</p></div></Reveal></div></div></section>
    <section className="closing-cta container"><div className="closing-mark">d<span>·</span></div><div><div className="eyebrow">SMALL OBJECT. OPEN DOOR.</div><h2>Your story goes <em>where you go.</em></h2></div><Link className="button button-dark" href="/shop">Explore the collection <ArrowRight size={15}/></Link></section>
  </>;
}
