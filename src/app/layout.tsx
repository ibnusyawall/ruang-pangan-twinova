import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/Providers";

export const metadata: Metadata = {
  title: "RUANG PANGANKU — Dari Tangan Petani, Langsung ke Dapur Anda",
  description:
    "Ekosistem marketplace pertanian digital yang menghubungkan petani lokal Indonesia langsung dengan konsumen, UMKM, restoran, hotel, dan mitra logistik GOPANG.",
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
    <html
      lang="id"
      data-scroll-behavior="smooth"
      style={{ colorScheme: "light" }}
      className="h-full antialiased"
    >
      <head>
        <meta name="color-scheme" content="light only" />
      </head>
      <body className="min-h-full flex flex-col bg-[#FFFDF5] text-[#252A25]">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
