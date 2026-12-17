"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";
import { ShoppingBag, Menu, X, UserRound } from "lucide-react";
import { CartDrawer } from "@/components/cart-drawer";
import { createClient } from "@/lib/supabase/client";

export function SiteHeader() {
  const [menu, setMenu] = useState(false);
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const items = useCart((state) => state.items);
  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;
    let active = true;
    void supabase.auth.getUser().then(({ data }) => { if (active) setEmail(data.user?.email ?? ""); });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => setEmail(session?.user.email ?? ""));
    return () => { active = false; subscription.unsubscribe(); };
  }, []);
  return <><div className="topline">A little display. Lots of personality. <Link href="/shop">Meet your Dizi <span>↗</span></Link></div><header className="site-nav"><div className="nav-inner"><Link className="brand" href="/"><span className="brand-icon">d<span>·</span></span><span>DIZI<small>KEYCHAIN</small></span></Link><button className="nav-toggle" onClick={()=>setMenu(!menu)} aria-label={menu?"Close navigation":"Open navigation"}>{menu?<X/>:<Menu/>}</button><nav className={menu?"nav-links nav-open":"nav-links"}><Link onClick={()=>setMenu(false)} href="/shop">Shop</Link><Link onClick={()=>setMenu(false)} href="/#how">How it works</Link><Link onClick={()=>setMenu(false)} href="/#shop">Our collection</Link></nav><div className="nav-actions">{email?<Link className="account-link" href="/account"><UserRound size={16}/><span>Account</span></Link>:<Link className="account-link" href="/login"><UserRound size={16}/><span>Sign in</span></Link>}<button className="bag-button" onClick={()=>setOpen(true)} aria-label={`Shopping bag, ${items.reduce((n,item)=>n+item.quantity,0)} items`}><ShoppingBag size={17}/><span>Bag</span><b>{items.reduce((n,item)=>n+item.quantity,0)}</b></button></div></div></header><CartDrawer open={open} onClose={()=>setOpen(false)}/></>;
}
