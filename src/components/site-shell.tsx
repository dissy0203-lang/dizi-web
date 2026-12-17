import Link from "next/link";
import { SiteHeader } from "@/components/site-header";

export function SiteShell({ children }: { children: React.ReactNode }) {
  return <><SiteHeader />{children}<footer className="site-footer"><Link className="brand" href="/"><span className="brand-icon">d<span>·</span></span><span>DIZI<small>KEYCHAIN</small></span></Link><p>Small display. Big personality.</p><nav><Link href="/shop">Shop</Link><Link href="/#how">How it works</Link><Link href="/account">My account</Link></nav><span>© 2026 Dizi Keychain</span></footer></>;
}
