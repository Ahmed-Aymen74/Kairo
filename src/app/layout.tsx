import type { Metadata } from "next";
import { Anton, Inter, IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";
import { BRAND } from "@/config/brand";
import { AppProvider } from "@/components/providers/AppProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { MagneticCursor } from "@/components/ui/MagneticCursor";
import { CookieConsent } from "@/components/ui/CookieConsent";

const anton = Anton({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-anton",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const ibmArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-arabic",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${BRAND.name} — Egyptian Editorial Streetwear`,
  description: BRAND.taglineEn,
  openGraph: {
    title: `${BRAND.name} — Egyptian Editorial Streetwear`,
    description: BRAND.taglineEn,
    type: "website",
    locale: "en_EG",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      dir="ltr"
      suppressHydrationWarning
      className={`${anton.variable} ${inter.variable} ${ibmArabic.variable}`}
    >
      <body className="min-h-screen flex flex-col">
        <AppProvider>
          <MagneticCursor />
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <CartDrawer />
          <CookieConsent />
        </AppProvider>
      </body>
    </html>
  );
}
