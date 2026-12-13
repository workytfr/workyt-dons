import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Funnel_Display, Montserrat } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { PanierProvider } from "@/components/panier/PanierProvider";
import PanierTiroir from "@/components/panier/PanierTiroir";
import { BOUTIQUE_ACTIVE, SITE_URL } from "@/lib/config";

const funnelDisplay = Funnel_Display({ subsets: ["latin"], variable: "--font-funnel-display", display: "swap" });
const montserrat = Montserrat({ subsets: ["latin"], variable: "--font-montserrat", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Soutenir Workyt — dons et boutique solidaire", template: "%s | Workyt Dons" },
  description:
    "Faites un don à Workyt, l'association qui rend l'entraide scolaire gratuite pour tous, ou soutenez-la en achetant dans sa boutique solidaire.",
  icons: {
    icon: [
      { url: "/favicon-48x48.png", sizes: "48x48", type: "image/png" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "Workyt",
    title: "Soutenir Workyt — dons et boutique solidaire",
    description: "Cours, fiches et forum gratuits, écrits par des bénévoles. Votre don les garde gratuits.",
  },
};

export const viewport: Viewport = { themeColor: "#fdfaf4" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" className={`${funnelDisplay.variable} ${montserrat.variable}`}>
      <body className="min-h-dvh">
        <PanierProvider>
          <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-wk-ink focus:px-4 focus:py-2 focus:text-white">
            Aller au contenu
          </a>
          <Header boutique={BOUTIQUE_ACTIVE} />
          <main id="contenu">{children}</main>
          <Footer boutique={BOUTIQUE_ACTIVE} />
          {BOUTIQUE_ACTIVE && <PanierTiroir />}
        </PanierProvider>
      </body>
    </html>
  );
}
