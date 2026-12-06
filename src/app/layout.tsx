import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dizi Keychain — Your world, one tap away",
  description: "A digital keychain for sharing your links and profile with a tap.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en"><body>{children}</body></html>
  );
}
