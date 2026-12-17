import type { Metadata } from "next";
import "./globals.css";
import { SiteShell } from "@/components/site-shell";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: "Dizi Keychain — A little display with personality",
  description: "Designer digital keychains with a tiny animated screen, expressive colors and customizable display settings.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en"><body><SiteShell>{children}</SiteShell><Toaster richColors position="bottom-right"/></body></html>
  );
}
