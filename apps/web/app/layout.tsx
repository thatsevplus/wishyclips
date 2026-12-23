import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Inter } from "next/font/google";
import { Fireworks } from "@/components/Fireworks";
import { Footer } from "@/components/Footer";
import { APP_URL } from "@/lib/env";
import "./globals.css";

const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: "wishyclips — Little clips for big moments.",
  description: "Wish New Year to your loved ones with funny videos.",
  openGraph: {
    title: "wishyclips — Little clips for big moments.",
    description: "Wish New Year to your loved ones with funny videos.",
    siteName: "wishyclips",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#04061a" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${bricolage.variable} ${inter.variable}`}>
      <body className="font-sans antialiased">
        <Fireworks />
        <div className="relative z-10">
          {children}
          <Footer />
        </div>
      </body>
    </html>
  );
}
