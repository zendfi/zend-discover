import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { getHome } from "@/lib/api";
import { site } from "@/lib/site";
import "./globals.css";

const geist = localFont({
  src: [
    { path: "./fonts/Geist-Light.ttf", weight: "300" },
    { path: "./fonts/Geist-Regular.ttf", weight: "400" },
    { path: "./fonts/Geist-Medium.ttf", weight: "500" },
    { path: "./fonts/Geist-SemiBold.ttf", weight: "600" },
    { path: "./fonts/Geist-Bold.ttf", weight: "700" },
  ],
  variable: "--font-geist",
  display: "swap",
});

const title = "Zend Discover";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: title, template: `%s · ${title}` },
  description: site.description,
  openGraph: { title, description: site.description, url: site.url, siteName: "Zend", type: "website" },
  twitter: { card: "summary_large_image", title, description: site.description },
};

export const viewport: Viewport = { themeColor: "#F2F1ED", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Shared with the Home page's own fetch, so this costs nothing extra. If Zend is down, the menu is simply empty.
  const home = await getHome().catch(() => null);
  return (
    <html lang="en" className={geist.variable}>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Header nav={home?.nav ?? []} />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
