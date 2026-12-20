import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Merriweather_Sans, Source_Code_Pro } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin", "vietnamese"],
  weight: ["600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});
const merriweather = Merriweather_Sans({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "600"],
  variable: "--font-merriweather",
  display: "swap",
});
const sourceCode = Source_Code_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["600"],
  variable: "--font-source-code",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Tết Đông Hồ Tarot — Tra Cứu Lá Bài",
  description: "Nhập số lá bài từ 0 đến 77 để nhận thông điệp đầu xuân từ bộ bài Dê Đông Hồ.",
};

export const viewport: Viewport = {
  themeColor: "#1D100E",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={`${cormorant.variable} ${merriweather.variable} ${sourceCode.variable}`}>
      <body>{children}</body>
    </html>
  );
}
