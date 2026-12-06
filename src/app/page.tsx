"use client";

import { useEffect, useMemo, useState } from "react";

const items = [
  { name: "Dizi Lime", type: "Everyday", color: "Graphite + lime", price: 450, mark: "01", hue: "violet", image: "/products/dizi-lime.jpg" },
  { name: "Dizi Copper", type: "Colorful", color: "Copper + cream", price: 450, mark: "02", hue: "coral", image: "/products/dizi-copper.jpg" },
  { name: "Dizi Sage", type: "Minimal", color: "Sage + brass", price: 450, mark: "03", hue: "mint", image: "/products/dizi-sage.jpg" },
];

export default function Home() {
  const [filter, setFilter] = useState("All styles");
  const [cart, setCart] = useState<string[]>([]);
  const [menu, setMenu] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkout, setCheckout] = useState(false);
  const [email, setEmail] = useState("");
  const [notice, setNotice] = useState("");
  useEffect(() => { const id = window.setTimeout(() => { try { setCart(JSON.parse(localStorage.getItem("dizi-cart") || "[]")); } catch { setCart([]); } }, 0); return () => window.clearTimeout(id); }, []);
  useEffect(() => {
    const targets = document.querySelectorAll(".hero-copy,.hero-product,.ticker,.shop .section-head,.filters,.product,.how-aside,.steps > div,.story,footer");
    const reveal = new IntersectionObserver((entries) => entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add("revealed"); reveal.unobserve(entry.target); } }), { threshold: 0.14 });
    targets.forEach((el) => { el.classList.add("scroll-reveal"); reveal.observe(el); });
    const onScroll = () => document.documentElement.style.setProperty("--scroll-progress", `${Math.min(window.scrollY / 700, 1)}`);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { reveal.disconnect(); window.removeEventListener("scroll", onScroll); };
  }, []);
  function add(name: string) { const next = [...cart, name]; setCart(next); localStorage.setItem("dizi-cart", JSON.stringify(next)); setNotice(`${name} added to your bag`); setTimeout(() => setNotice(""), 2200); }
  function remove(name: string) { const next = cart.filter((x, i) => x !== name || cart.indexOf(name) !== i); setCart(next); localStorage.setItem("dizi-cart", JSON.stringify(next)); }
  const visible = useMemo(() => filter === "All styles" ? items : items.filter((p) => p.type === filter), [filter]);
  return <main>
    <div className="topline">A small tap. A big introduction. <a href="#shop">Meet your Dizi →</a></div>
    <header className="nav"><a className="logo" href="#home"><span className="logo-icon">d<span>·</span></span>DIZI <i>KEYCHAIN</i></a><button className="mobile-menu" onClick={() => setMenu(!menu)} aria-label="Toggle menu">☰</button><nav className={menu ? "links show" : "links"}><a onClick={()=>setMenu(false)} href="#shop">Shop</a><a onClick={()=>setMenu(false)} href="#how">How it works</a><a onClick={()=>setMenu(false)} href="#story">Our story</a></nav><button className="bag" onClick={()=>setCartOpen(true)}>Bag <b>{cart.length}</b></button></header>
    <section className="hero" id="home"><div className="orb orb-one"/><div className="orb orb-two"/><div className="hero-copy"><div className="pill"><span/> YOUR STORY, ONE TAP AWAY</div><h1>Make every<br/>hello <em>count.</em></h1><p>Your digital identity, clipped to your keys. Tap Dizi to a phone and share your socials, portfolio, contact card and more.</p><div className="actions"><a className="btn primary" href="#shop">Find your Dizi <span>↗</span></a><a className="underlink" href="#how">See how it works ↓</a></div><div className="micro"><span>✳</span> No app needed to receive your profile</div></div><div className="hero-product"><div className="halo"/><img className="hero-photo" src="/products/dizi-lime.jpg" alt="Dizi Lime keychain"/><div className="orbit orbit-a"/><div className="orbit orbit-b"/><div className="hero-label"><small>MEET YOUR NEW +1</small><b>DIZI LIME</b><span>One tap. Your whole world.</span></div><div className="spark s1">✳</div><div className="spark s2">✦</div></div><div className="hero-index">01 / MAKE YOUR INTRO COUNT</div></section>
    <section className="ticker"><div>YOUR LINKS <span>✳</span> YOUR PEOPLE <span>✳</span> YOUR MOMENT <span>✳</span> YOUR DIZI <span>✳</span> YOUR LINKS <span>✳</span> YOUR PEOPLE <span>✳</span> YOUR MOMENT <span>✳</span> YOUR DIZI</div></section>
    <section className="shop section" id="shop"><div className="section-head"><div><div className="eyebrow">THE KEYCHAIN THAT GETS YOU</div><h2>Pick your <em>personality.</em></h2></div><p>Choose your color, add your links, and take your introduction wherever life goes.</p></div><div className="filters">{["All styles","Everyday","Minimal","Colorful"].map((f)=><button className={filter===f?"selected":""} key={f} onClick={()=>setFilter(f)}>{f}</button>)}</div><div className="products">{visible.map((p)=><article className="product" key={p.name}><div className={`product-art ${p.hue}`}><img className="product-photo" src={p.image} alt={`${p.name} keychain`} loading="lazy"/><small>№ {p.mark}</small><button aria-label={`Add ${p.name} to bag`} onClick={()=>add(p.name)}>＋</button></div><div className="product-meta"><div><h3>{p.name}</h3><span>{p.color} · NFC digital keychain</span></div><b>₹{p.price.toLocaleString("en-IN")}</b></div></article>)}</div><p className="demo-note">All Dizi Keychains · ₹450 each.</p></section>
    <section className="how section" id="how"><div className="how-aside"><div className="eyebrow">NO APP. NO AWKWARD.</div><h2>Introduce yourself<br/><em>in one tap.</em></h2><p>A tiny NFC keychain turns the “what’s your handle?” moment into an easy hello.</p><a className="btn dark" href="#shop">Choose your Dizi ↗</a></div><div className="steps"><div><span>01</span><h3>Make it yours</h3><p>Add your socials, portfolio, contact info or favorite links to your Dizi profile.</p></div><div><span>02</span><h3>Clip it on</h3><p>Your digital keychain goes wherever your keys go: everyday carry, simplified.</p></div><div><span>03</span><h3>Tap & connect</h3><p>Tap a compatible phone. Your profile opens in the browser. That’s your intro.</p></div></div></section>
    <section className="story" id="story"><div className="story-mark">d<span>·</span></div><div className="eyebrow">SMALL OBJECT. OPEN DOOR.</div><h2>Less searching.<br/>More <em>connecting.</em></h2><p>Dizi makes it a little easier to share who you are, right when it matters.</p><a className="underlink" href="#shop">Find your everyday plus-one →</a></section>
    <footer><a className="logo" href="#home"><span className="logo-icon">d<span>·</span></span>DIZI <i>KEYCHAIN</i></a><span>Small tap. Big hello.</span><div><a href="#shop">Shop</a><a href="#how">How it works</a><a href="mailto:hello@dizikeychain.example">Contact</a></div><small>© 2026 Dizi Keychain</small></footer>
    {notice&&<div className="notice">{notice}</div>}
    {cartOpen&&<div className="overlay" onClick={()=>setCartOpen(false)}><section className="drawer" onClick={e=>e.stopPropagation()}><button className="drawer-close" onClick={()=>{setCartOpen(false);setCheckout(false)}}>×</button><h2>{checkout?"Checkout":"Your bag"}</h2>{!checkout?<>{cart.length?cart.map((name,i)=><div className="cart-row" key={`${name}-${i}`}><span>{name} · ₹450</span><button onClick={()=>remove(name)}>Remove</button></div>):<p>Your bag is empty. Pick a Dizi color to get started.</p>}<p className="cart-total">Total · ₹{(cart.length*450).toLocaleString("en-IN")}</p><button className="btn primary" disabled={!cart.length} onClick={()=>setCheckout(true)}>Continue to checkout →</button></>:<form onSubmit={e=>{e.preventDefault();setNotice("Checkout setup requires a payment provider. Your bag is saved.");setCheckout(false);setCartOpen(false);setTimeout(()=>setNotice(""),3500)}}><label>Email<input required type="email" value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Full name<input required minLength={2}/></label><label>Phone<input required inputMode="tel" pattern="[0-9+ ()-]{8,16}"/></label><label>Delivery address<textarea required minLength={8}/></label><p className="cart-total">{cart.length} × Dizi Keychain · ₹{cart.length*450}</p><button className="btn primary">Place order</button><small>Payment processing is not configured yet. No payment will be collected.</small></form>}</section></div>}
  </main>
}
