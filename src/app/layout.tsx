import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/Providers";

export const metadata: Metadata = {
  title: "RUANG PANGAN — Dari Tangan Petani, Langsung ke Dapur Anda",
  description:
    "Ekosistem marketplace pertanian digital yang menghubungkan petani lokal Indonesia langsung dengan konsumen, UMKM, restoran, hotel, dan mitra logistik.",
  icons: {
    icon: [
      { url: "/images/logo-mark.png?v=2", type: "image/png" },
      { url: "/favicon.ico?v=2", sizes: "any" },
    ],
    apple: "/images/logo-mark.png?v=2",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" data-scroll-behavior="smooth" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#FAFAFA] text-[#263238]">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
