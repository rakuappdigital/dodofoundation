import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "900"],
  style: ["normal", "italic"],
});

const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Dodo Foundation — Bekarlığa Destek Vakfı",
  description:
    "Bekar arkadaşımız Dodo'nun haftalık masrafları, çapkınlık giderleri, kişisel bakımı ve gönül işleri Ar-Ge giderleri için yardım kuruluşu. (Parodidir, gerçek ödeme alınmaz.)",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className={`${fraunces.variable} ${inter.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-[#0b0a09] text-[#f3ede1] antialiased">
        {children}
      </body>
    </html>
  );
}
