"use client";

import { useMemo, useState } from "react";

const items = [
  { name: "Dizi Classic", type: "Everyday", color: "Electric violet", price: 799, mark: "01", hue: "violet" },
  { name: "Dizi Halo", type: "Minimal", color: "Pearl white", price: 899, mark: "02", hue: "pearl" },
  { name: "Dizi Pop", type: "Colorful", color: "Solar coral", price: 849, mark: "03", hue: "coral" },
  { name: "Dizi Duo", type: "Bundle", color: "Midnight + mint", price: 1499, mark: "04", hue: "mint" },
];

export default function Home() {
  const [filter, setFilter] = useState("All styles");
  const [cart, setCart] = useState<string[]>([]);
  const [menu, setMenu] = useState(false);
  const visible = useMemo(() => filter === "All styles" ? items : items.filter((p) => p.type === filter), [filter]);
  return <main>
    <div className="topline">A small tap. A big introduction. <a href="#shop">Meet your Dizi →</a></div>
    <header className="nav"><a className="logo" href="#home"><span className="logo-icon">d<span>·</span></span>DIZI <i>KEYCHAIN</i></a><button className="mobile-menu" onClick={() => setMenu(!menu)} aria-label="Toggle menu">☰</button><nav className={menu ? "links show" : "links"}><a href="#shop">Shop</a><a href="#how">How it works</a><a href="#story">Our story</a></nav><a className="bag" href="#shop">Bag <b>{cart.length}</b></a></header>
    <section className="hero" id="home"><div className="orb orb-one"/><div className="orb orb-two"/><div className="hero-copy"><div className="pill"><span/> YOUR STORY, ONE TAP AWAY</div><h1>Make every<br/>hello <em>count.</em></h1><p>Your digital identity, clipped to your keys. Tap Dizi to a phone and share your socials, portfolio, contact card and more.</p><div className="actions"><a className="btn primary" href="#shop">Find your Dizi <span>↗</span></a><a className="underlink" href="#how">See how it works ↓</a></div><div className="micro"><span>✳</span> No app needed to receive your profile</div></div><div className="hero-product"><div className="halo"/><div className="tag tag-hero"><span>D</span><i>●</i></div><div className="orbit orbit-a"/><div className="orbit orbit-b"/><div className="hero-label"><small>MEET YOUR NEW +1</small><b>DIZI CLASSIC</b><span>One tap. Your whole world.</span></div><div className="spark s1">✳</div><div className="spark s2">✦</div></div><div className="hero-index">01 / MAKE YOUR INTRO COUNT</div></section>
    <section className="ticker"><div>YOUR LINKS <span>✳</span> YOUR PEOPLE <span>✳</span> YOUR MOMENT <span>✳</span> YOUR DIZI <span>✳</span> YOUR LINKS <span>✳</span> YOUR PEOPLE <span>✳</span> YOUR MOMENT <span>✳</span> YOUR DIZI</div></section>
    <section className="shop section" id="shop"><div className="section-head"><div><div className="eyebrow">THE KEYCHAIN THAT GETS YOU</div><h2>Pick your <em>personality.</em></h2></div><p>Choose your color, add your links, and take your introduction wherever life goes.</p></div><div className="filters">{["All styles","Everyday","Minimal","Colorful","Bundle"].map((f)=><button className={filter===f?"selected":""} key={f} onClick={()=>setFilter(f)}>{f}</button>)}</div><div className="products">{visible.map((p)=><article className="product" key={p.name}><div className={`product-art ${p.hue}`}><div className="tag"><span>D</span><i>●</i></div><small>№ {p.mark}</small><button aria-label={`Add ${p.name} to bag`} onClick={()=>setCart([...cart,p.name])}>＋</button></div><div className="product-meta"><div><h3>{p.name}</h3><span>{p.color} · NFC digital keychain</span></div><b>₹{p.price.toLocaleString("en-IN")}</b></div></article>)}</div><p className="demo-note">Product concepts and indicative pricing. Checkout is not connected yet.</p></section>
    <section className="how section" id="how"><div className="how-aside"><div className="eyebrow">NO APP. NO AWKWARD.</div><h2>Introduce yourself<br/><em>in one tap.</em></h2><p>A tiny NFC keychain turns the “what’s your handle?” moment into an easy hello.</p><a className="btn dark" href="#shop">Choose your Dizi ↗</a></div><div className="steps"><div><span>01</span><h3>Make it yours</h3><p>Add your socials, portfolio, contact info or favorite links to your Dizi profile.</p></div><div><span>02</span><h3>Clip it on</h3><p>Your digital keychain goes wherever your keys go: everyday carry, simplified.</p></div><div><span>03</span><h3>Tap & connect</h3><p>Tap a compatible phone. Your profile opens in the browser. That’s your intro.</p></div></div></section>
    <section className="story" id="story"><div className="story-mark">d<span>·</span></div><div className="eyebrow">SMALL OBJECT. OPEN DOOR.</div><h2>Less searching.<br/>More <em>connecting.</em></h2><p>Dizi makes it a little easier to share who you are, right when it matters.</p><a className="underlink" href="#shop">Find your everyday plus-one →</a></section>
    <footer><a className="logo" href="#home"><span className="logo-icon">d<span>·</span></span>DIZI <i>KEYCHAIN</i></a><span>Small tap. Big hello.</span><div><a href="#shop">Shop</a><a href="#how">How it works</a><a href="mailto:hello@dizikeychain.example">Contact</a></div><small>© 2026 Dizi Keychain</small></footer>
  </main>
}
