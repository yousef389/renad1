import type { Metadata, Viewport } from "next";
import { Amiri, Cairo, Cormorant_Garamond } from "next/font/google";
import "./globals.css";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "600", "700"],
  variable: "--font-cairo",
  display: "swap",
});

const amiri = Amiri({
  subsets: ["arabic"],
  weight: ["400", "700"],
  variable: "--font-amiri",
  display: "swap",
});

const displaySerif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: "RENAD'S CHRISTMAS DREAM • 12.12.2026",
  description:
    "عالم شتوي تفاعلي ثلاثي الأبعاد إهداء لريناد بمناسبة 12.12.2026 — RENAD'S CHRISTMAS DREAM",
};

export const viewport: Viewport = {
  themeColor: "#060e1c",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${cairo.variable} ${amiri.variable} ${displaySerif.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
