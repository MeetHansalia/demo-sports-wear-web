import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { StorefrontProviders } from "@/contexts/StorefrontProviders";
import { Header } from "@/components/navigation/Header";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { PreviewModeBanner } from "@/components/common/PreviewModeBanner";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "WE FIVE Sportswear — Quiet Power Within.",
    template: "%s | WE FIVE Sportswear",
  },
  description:
    "Architectural technical sportswear engineered for composure in motion. Explore sculpted essentials, weather-shielded outerwear, and interactive AI Size Guidance.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${cormorant.variable} antialiased`}
    >
      <body className="min-h-screen flex flex-col bg-white text-[#111111] overflow-x-hidden">
        <StorefrontProviders>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <CartDrawer />
          <PreviewModeBanner />
        </StorefrontProviders>
      </body>
    </html>
  );
}
