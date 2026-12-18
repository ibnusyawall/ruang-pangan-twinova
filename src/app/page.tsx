import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Sprout,
  ShieldCheck,
  Truck,
  Sparkles,
  TrendingUp,
  Carrot,
  Apple,
  Leaf,
  Droplets,
  Wheat,
  UploadCloud,
  Search,
  ShoppingBag,
  PackageCheck,
  MapPin,
  Star,
  CheckCircle2,
  Building2,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";
import { MobileHomeSearch } from "@/components/MobileHomeSearch";
import { formatRupiah } from "@/lib/format";

export const dynamic = "force-dynamic";

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  sayuran: <Carrot className="w-6 h-6" />,
  "buah-buahan": <Apple className="w-6 h-6" />,
  organik: <Leaf className="w-6 h-6" />,
  hidroponik: <Droplets className="w-6 h-6" />,
  "hasil-pertanian-lainnya": <Wheat className="w-6 h-6" />,
};

export default async function LandingPage() {
  const [categories, featuredProducts, marketPrices] = await Promise.all([
    prisma.category.findMany({
      include: { _count: { select: { products: true } } },
    }),
    prisma.product.findMany({
      where: { isAvailable: true },
      include: {
        category: true,
        farmer: {
          select: { id: true, farmName: true, location: true, city: true },
        },
        images: true,
      },
      orderBy: { soldKg: "desc" },
      take: 8,
    }),
    prisma.marketPrice.findMany({ take: 3 }),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFDF5] text-[#252A25]">
      <Navbar />

      <main className="flex-1">
        {/* ============================================================
            MOBILE APP-LIKE HERO & SEARCH (320px - 767px)
           ============================================================ */}
        <section className="md:hidden px-4 pt-4 pb-2 space-y-4">
          {/* Full-Width Mobile Search Bar */}
          <MobileHomeSearch />

          {/* Compact App-Like Hero Card */}
          <div className="relative rounded-3xl overflow-hidden bg-[#245C38] text-white shadow-md">
            <img
              src="/images/fresh-harvest-crate.jpg"
              alt="Hasil panen segar petani Ruang Panganku"
              className="absolute inset-0 w-full h-full object-cover opacity-30 mix-blend-luminosity"
            />
            <div className="relative z-10 p-5 space-y-3 bg-gradient-to-r from-[#245C38]/95 via-[#245C38]/85 to-[#245C38]/40">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-[#F4C542] text-[11px] font-bold">
                <Sprout className="w-3.5 h-3.5" />
                Langsung dari Petani Lokal
              </span>
              <h1 className="font-heading font-bold text-xl leading-snug">
                Panen Segar Hari Ini, Langsung ke Dapur Anda.
              </h1>
              <p className="text-xs text-green-50/90 leading-relaxed max-w-[260px]">
                Sayur, buah, dan bahan pangan organik tanpa tengkulak dengan harga transparan.
              </p>
              <div className="flex items-center gap-2 pt-1">
                <Link
                  href="/produk"
                  className="px-4 py-2.5 rounded-full bg-[#F4C542] text-[#252A25] text-xs font-bold inline-flex items-center gap-1.5 shadow-sm"
                >
                  <span>Belanja Sekarang</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/mitra-petani"
                  className="px-3.5 py-2.5 rounded-full bg-white/15 text-white text-xs font-semibold border border-white/25"
                >
                  Jadi Petani
                </Link>
              </div>
            </div>
          </div>

          {/* Mobile Quick Actions (Reference 1 App-Like Strip) */}
          <div className="grid grid-cols-4 gap-2">
            {[
              {
                label: "Paket 50rb",
                href: "/dashboard/konsumen?tab=langganan",
                icon: <Sparkles className="w-4 h-4 text-[#245C38]" />,
                bg: "bg-[#FFF4DC]",
              },
              {
                label: "Harga Pasar",
                href: "/harga-pasar",
                icon: <TrendingUp className="w-4 h-4 text-[#245C38]" />,
                bg: "bg-[#EAF4E7]",
              },
              {
                label: "Petani",
                href: "/mitra-petani",
                icon: <Sprout className="w-4 h-4 text-[#245C38]" />,
                bg: "bg-[#EAF4E7]",
              },
              {
                label: "GOPANG",
                href: "/mitra-gopang",
                icon: <Truck className="w-4 h-4 text-[#245C38]" />,
                bg: "bg-[#FFF4DC]",
              },
            ].map((qa) => (
              <Link
                key={qa.label}
                href={qa.href}
                className="flex flex-col items-center gap-1.5 p-2.5 rounded-2xl bg-white border border-[#E3E8E2] shadow-2xs"
              >
                <span className={`w-9 h-9 rounded-xl ${qa.bg} flex items-center justify-center`}>
                  {qa.icon}
                </span>
                <span className="text-[10px] font-semibold text-[#252A25] text-center leading-tight">
                  {qa.label}
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* ============================================================
            DESKTOP PREMIUM ORGANIC GROCERY HERO (768px+)
           ============================================================ */}
        <section
          id="beranda"
          className="hidden md:block relative overflow-hidden bg-[#245C38] text-white"
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,#4CAF50_0%,transparent_48%)] opacity-30 pointer-events-none" />
          <div className="max-w-7xl mx-auto px-6 lg:px-8 pt-12 pb-20 lg:pt-16 lg:pb-24 relative">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-6 space-y-6">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 text-[#F4C542] text-xs font-bold tracking-wide">
                  <Sprout className="w-4 h-4" />
                  <span>RUANG PANGANKU &bull; FRESH ORGANIC FARM-TO-TABLE</span>
                </div>

                <h1 className="font-heading font-bold text-4xl lg:text-5xl text-white leading-[1.15] tracking-tight">
                  Panen Lebih Bernilai,{" "}
                  <span className="text-[#F4C542]">Pangan Lebih Mudah Didapat.</span>
                </h1>

                <p className="text-base lg:text-lg text-green-50/90 leading-relaxed max-w-xl">
                  Belanja sayuran organik, buah segar, dan hasil pertanian pilihan langsung dari
                  kebun petani lokal Indonesia. Lebih segar, lebih adil, dan transparan.
                </p>

                <div className="flex flex-wrap items-center gap-3.5 pt-1">
                  <Link
                    href="/produk"
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#F4C542] text-[#252A25] font-bold text-sm hover:bg-[#eab933] transition-all shadow-md hover:shadow-lg"
                  >
                    <span>Belanja Sekarang</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="#produk-unggulan"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border-2 border-white/35 text-white font-semibold text-sm hover:bg-white/15 transition-colors"
                  >
                    <span>Jelajahi Produk</span>
                  </Link>
                </div>

                <div className="grid grid-cols-3 gap-6 pt-5 border-t border-white/15 max-w-md">
                  <div>
                    <div className="font-heading font-bold text-2xl text-[#F4C542]">100%</div>
                    <div className="text-xs text-green-100">Langsung dari Kebun</div>
                  </div>
                  <div>
                    <div className="font-heading font-bold text-2xl text-[#F4C542]">+28%</div>
                    <div className="text-xs text-green-100">Harga Lebih Adil</div>
                  </div>
                  <div>
                    <div className="font-heading font-bold text-2xl text-[#F4C542]">&lt; 24 Jam</div>
                    <div className="text-xs text-green-100">Panen ke Dapur</div>
                  </div>
                </div>
              </div>

              {/* Desktop Hero Visual */}
              <div className="lg:col-span-6 relative">
                <div className="relative rounded-[32px] overflow-hidden shadow-2xl border-4 border-white/15 bg-[#EAF4E7]">
                  <img
                    src="/images/fresh-harvest-crate.jpg"
                    alt="Sayuran, buah, dan hasil pertanian segar Ruang Panganku"
                    className="w-full h-[380px] lg:h-[430px] object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#252A25]/60 via-transparent to-transparent" />

                  {/* Floating Live Market Price Card */}
                  <div className="absolute bottom-4 left-4 w-80 bg-white/95 backdrop-blur-md rounded-2xl p-4 shadow-xl border border-white/70 text-[#252A25]">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-bold text-[#245C38] bg-[#EAF4E7] px-2.5 py-0.5 rounded-full">
                        Harga Petani Hari Ini
                      </span>
                      <Link
                        href="/harga-pasar"
                        className="text-[11px] text-[#245C38] font-semibold hover:underline"
                      >
                        Lihat Semua &rarr;
                      </Link>
                    </div>
                    <div className="space-y-1.5">
                      {marketPrices.map((mp) => (
                        <div
                          key={mp.id}
                          className="flex items-center justify-between text-xs border-b border-[#E3E8E2] last:border-0 pb-1 last:pb-0"
                        >
                          <span className="font-medium text-[#252A25]">{mp.commodityName}</span>
                          <span className="font-bold text-[#245C38]">
                            {formatRupiah(mp.farmerPrice)}/kg
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Floating Farmer Badge */}
                  <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-md rounded-2xl px-3.5 py-2.5 shadow-lg flex items-center gap-2.5 text-[#252A25]">
                    <span className="w-8 h-8 rounded-xl bg-[#FFF4DC] text-[#245C38] flex items-center justify-center">
                      <Sparkles className="w-4 h-4" />
                    </span>
                    <div className="leading-tight">
                      <span className="text-xs font-bold block">Paket Sayur Dapur</span>
                      <span className="text-[11px] text-[#245C38] font-bold">
                        Rp50.000 / Minggu
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Organic Wave Bottom Divider (Reference 2 Style) */}
          <div className="w-full overflow-hidden leading-none">
            <svg
              viewBox="0 0 1440 56"
              height="48"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="w-full h-10 lg:h-12 block"
              preserveAspectRatio="none"
            >
              <path
                d="M0 32C280 68 560 0 880 28C1120 48 1300 16 1440 28V56H0V32Z"
                fill="#FFFDF5"
              />
            </svg>
          </div>
        </section>

        {/* ============================================================
            DUAL PROMOTION BANNERS (Inspired by Reference 2)
           ============================================================ */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-8 pb-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            <Link
              href="/dashboard/konsumen?tab=langganan"
              className="group rounded-3xl bg-[#FFF4DC] border border-[#F4C542]/40 p-5 sm:p-6 flex items-center justify-between gap-4 hover:shadow-md transition-all overflow-hidden relative"
            >
              <div className="space-y-2 z-10 flex-1 min-w-0">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#F4C542] text-[#252A25] text-[10px] sm:text-[11px] font-bold">
                  Langganan Hemat
                </span>
                <h2 className="font-heading font-bold text-base sm:text-xl text-[#252A25] leading-snug">
                  Paket Sayur Dapur Rp50.000/Minggu
                </h2>
                <p className="text-xs text-[#252A25]/75">
                  5 jenis sayur segar petik pagi, diantar rutin langsung ke rumah Anda.
                </p>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#245C38] group-hover:translate-x-0.5 transition-transform">
                  Berlangganan Sekarang <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
              <div
                style={{ width: 112, height: 112 }}
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden shadow-sm shrink-0"
              >
                <img
                  src="/images/fresh-harvest-crate.jpg"
                  alt="Paket sayur segar mingguan"
                  width={112}
                  height={112}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
              </div>
            </Link>

            <Link
              href="/register?role=PEMBELI_BISNIS"
              className="group rounded-3xl bg-[#EAF4E7] border border-[#4CAF50]/30 p-5 sm:p-6 flex items-center justify-between gap-4 hover:shadow-md transition-all overflow-hidden relative"
            >
              <div className="space-y-2 z-10 flex-1 min-w-0">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#245C38] text-white text-[10px] sm:text-[11px] font-bold">
                  Khusus UMKM &amp; HoReCa
                </span>
                <h2 className="font-heading font-bold text-base sm:text-xl text-[#252A25] leading-snug">
                  Pasokan Grosir Langsung Kebun
                </h2>
                <p className="text-xs text-[#252A25]/75">
                  Harga grosir transparan, negosiasi RFQ, invoice rapi, dan armada GOPANG.
                </p>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#245C38] group-hover:translate-x-0.5 transition-transform">
                  Daftar Akun Bisnis <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
              <div
                style={{ width: 112, height: 112 }}
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden shadow-sm shrink-0"
              >
                <img
                  src="/images/hero-farmer.jpg"
                  alt="Petani pemasok grosir restoran dan UMKM"
                  width={112}
                  height={112}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
              </div>
            </Link>
          </div>
        </section>

        {/* ============================================================
            CATEGORY SECTION (Horizontal Scroll on Mobile | 5-Col Desktop)
           ============================================================ */}
        <section id="kategori" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
          <div className="flex items-end justify-between gap-4 mb-5 md:mb-7">
            <div>
              <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#4CAF50]">
                Kategori Pilihan
              </span>
              <h2 className="font-heading font-bold text-lg sm:text-2xl md:text-3xl text-[#252A25] mt-0.5">
                Belanja Berdasarkan Kategori
              </h2>
            </div>
            <Link
              href="/produk"
              className="text-xs sm:text-sm font-semibold text-[#245C38] hover:underline inline-flex items-center gap-1 shrink-0"
            >
              <span>Lihat Semua</span>
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </Link>
          </div>

          {/* Mobile Horizontal Scroll -> Desktop 5-Column Grid */}
          <div className="flex md:grid md:grid-cols-5 gap-3 sm:gap-4 overflow-x-auto md:overflow-visible no-scrollbar pb-2 md:pb-0 -mx-4 px-4 md:mx-0 md:px-0">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/produk?category=${cat.slug}`}
                className="group shrink-0 w-32 md:w-auto bg-white rounded-2xl sm:rounded-3xl border border-[#E3E8E2] p-3.5 sm:p-5 hover:border-[#245C38] hover:shadow-md transition-all flex flex-col items-center md:items-start text-center md:text-left gap-2.5"
              >
                <span className="w-12 h-12 rounded-2xl bg-[#EAF4E7] text-[#245C38] group-hover:bg-[#245C38] group-hover:text-white transition-colors flex items-center justify-center">
                  {CATEGORY_ICONS[cat.slug] || <Sprout className="w-6 h-6" />}
                </span>
                <div>
                  <h3 className="font-heading font-semibold text-xs sm:text-base text-[#252A25] line-clamp-1">
                    {cat.name}
                  </h3>
                  <p className="text-[11px] sm:text-xs text-gray-500 mt-0.5">
                    {cat._count.products} produk
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ============================================================
            FEATURED PRODUCTS (2-Col Mobile | 3-Col Tablet | 4-Col Desktop)
           ============================================================ */}
        <section id="produk-unggulan" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-12">
          <div className="flex items-end justify-between gap-4 mb-5 md:mb-8">
            <div>
              <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#4CAF50]">
                Panen Segar Hari Ini
              </span>
              <h2 className="font-heading font-bold text-lg sm:text-2xl md:text-3xl text-[#252A25] mt-0.5">
                Produk Unggulan Pilihan
              </h2>
            </div>
            <Link
              href="/produk"
              className="inline-flex items-center gap-1.5 px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-full bg-[#EAF4E7] text-[#245C38] text-xs sm:text-sm font-semibold hover:bg-[#245C38] hover:text-white transition-colors shrink-0"
            >
              <span>Katalog Lengkap</span>
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>

        {/* ============================================================
            CARA KERJA (5 Steps)
           ============================================================ */}
        <section id="cara-kerja" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
          <div className="text-center max-w-2xl mx-auto mb-8 md:mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-[#4CAF50]">
              Alur Transparan
            </span>
            <h2 className="font-heading font-bold text-xl sm:text-2xl md:text-3xl text-[#252A25] mt-1">
              Cara Kerja Ruang Panganku
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 mt-1.5">
              Dari kebun petani lokal langsung ke meja makan Anda dalam 5 langkah mudah.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              {
                step: "01",
                title: "Petani Unggah Panen",
                desc: "Petani mencatat stok, tanggal panen, dan harga jual yang adil.",
                icon: <UploadCloud className="w-5 h-5" />,
              },
              {
                step: "02",
                title: "Pembeli Memilih",
                desc: "Konsumen & UMKM memilih hasil tani segar dari kebun terdekat.",
                icon: <Search className="w-5 h-5" />,
              },
              {
                step: "03",
                title: "Checkout Transparan",
                desc: "Pesan praktis dengan rincian harga dan ongkos kirim jelas.",
                icon: <ShoppingBag className="w-5 h-5" />,
              },
              {
                step: "04",
                title: "Petani Menyiapkan",
                desc: "Hasil panen dipetik pagi, disortir, dan dikemas higienis.",
                icon: <PackageCheck className="w-5 h-5" />,
              },
              {
                step: "05",
                title: "GOPANG Mengantarkan",
                desc: "Mitra kurir GOPANG mengantar cepat dengan peta pelacakan.",
                icon: <Truck className="w-5 h-5" />,
              },
            ].map((item) => (
              <div
                key={item.step}
                className="bg-white rounded-2xl border border-[#E3E8E2] p-4 sm:p-5 flex flex-col gap-2.5 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between">
                  <span className="w-10 h-10 rounded-xl bg-[#EAF4E7] text-[#245C38] flex items-center justify-center">
                    {item.icon}
                  </span>
                  <span className="font-heading font-bold text-xl text-[#E3E8E2]">{item.step}</span>
                </div>
                <h3 className="font-heading font-semibold text-sm sm:text-base text-[#252A25]">
                  {item.title}
                </h3>
                <p className="text-xs text-gray-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ============================================================
            KEUNGGULAN (Tentang Kami)
           ============================================================ */}
        <section id="tentang" className="bg-[#EAF4E7]/65 border-y border-[#E3E8E2] py-12 md:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              <div className="lg:col-span-5 space-y-4">
                <span className="text-xs font-bold uppercase tracking-wider text-[#245C38]">
                  Mengapa Ruang Panganku?
                </span>
                <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#252A25]">
                  Ekosistem Pangan yang Adil bagi Petani dan Pembeli
                </h2>
                <p className="text-sm text-[#252A25]/80 leading-relaxed">
                  Kami memangkas rantai distribusi panjang agar petani Indonesia memperoleh nilai
                  jual yang layak, sementara keluarga dan pelaku usaha kuliner menikmati pangan
                  segar berkualitas.
                </p>
                <div className="rounded-3xl overflow-hidden border border-[#E3E8E2] shadow-md">
                  <img
                    src="/images/hero-farmer.jpg"
                    alt="Petani Indonesia memanen sayuran segar"
                    className="w-full h-52 sm:h-60 object-cover"
                  />
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  {
                    title: "Langsung dari Petani",
                    desc: "Terhubung langsung dengan kebun terverifikasi tanpa tengkulak.",
                    icon: <Sprout className="w-5 h-5" />,
                  },
                  {
                    title: "Harga Transparan",
                    desc: "Pantau harga pasar harian dan rincian harga petani secara terbuka.",
                    icon: <TrendingUp className="w-5 h-5" />,
                  },
                  {
                    title: "Produk Lebih Segar",
                    desc: "Dipetik sesuai pesanan sehingga nutrisi dan kerenyahan terjaga.",
                    icon: <Sparkles className="w-5 h-5" />,
                  },
                  {
                    title: "Mendukung Petani Lokal",
                    desc: "95% hasil penjualan bersih langsung diterima petani Nusantara.",
                    icon: <ShieldCheck className="w-5 h-5" />,
                  },
                  {
                    title: "Distribusi GOPANG",
                    desc: "Didukung kurir GOPANG terintegrasi untuk pengiriman ritel & grosir.",
                    icon: <Truck className="w-5 h-5" />,
                  },
                  {
                    title: "Siap untuk UMKM & HoReCa",
                    desc: "Pembelian grosir, pemesanan rutin, RFQ, dan invoice resmi.",
                    icon: <Building2 className="w-5 h-5" />,
                  },
                ].map((adv) => (
                  <div
                    key={adv.title}
                    className="bg-white rounded-2xl border border-[#E3E8E2] p-5 space-y-2"
                  >
                    <span className="w-10 h-10 rounded-xl bg-[#EAF4E7] text-[#245C38] flex items-center justify-center">
                      {adv.icon}
                    </span>
                    <h3 className="font-heading font-semibold text-base text-[#252A25]">
                      {adv.title}
                    </h3>
                    <p className="text-xs text-gray-600 leading-relaxed">{adv.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            CTA BERGABUNG PETANI & MITRA GOPANG
           ============================================================ */}
        <section id="gabung-petani" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          <div className="rounded-3xl bg-[#245C38] text-white p-7 sm:p-12 relative overflow-hidden shadow-xl">
            <div className="absolute right-0 top-0 w-72 h-72 bg-[#4CAF50]/30 rounded-full blur-3xl pointer-events-none" />
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-8 space-y-3.5">
                <span className="inline-block px-3 py-1 rounded-full bg-white/15 text-[#F4C542] text-xs font-bold">
                  Untuk Petani &amp; Mitra Logistik Indonesia
                </span>
                <h2 className="font-heading font-bold text-2xl sm:text-3xl lg:text-4xl leading-snug">
                  Jual Hasil Panen Anda Langsung ke Ribuan Pembeli &amp; Bisnis Kuliner
                </h2>
                <p className="text-xs sm:text-base text-green-100 max-w-2xl leading-relaxed">
                  Kelola stok panen langsung dari HP, pantau harga pasar harian, dapatkan prediksi
                  permintaan pasar, dan nikmati penjemputan langsung oleh kurir GOPANG.
                </p>
              </div>
              <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3">
                <Link
                  href="/mitra-petani"
                  className="px-6 py-3.5 rounded-full bg-[#F4C542] text-[#252A25] font-bold text-sm text-center hover:bg-[#eab933] transition-colors shadow-md"
                >
                  Daftar Sebagai Petani
                </Link>
                <Link
                  href="/mitra-gopang"
                  className="px-6 py-3.5 rounded-full bg-white/15 text-white font-semibold text-sm text-center hover:bg-white/25 transition-colors border border-white/25"
                >
                  Gabung Mitra GOPANG
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            TESTIMONI PENGGUNA
           ============================================================ */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 md:pb-16">
          <div className="text-center max-w-xl mx-auto mb-8">
            <span className="text-xs font-bold uppercase tracking-wider text-[#4CAF50]">
              Suara Ekosistem
            </span>
            <h2 className="font-heading font-bold text-xl sm:text-2xl md:text-3xl text-[#252A25] mt-1">
              Dipercaya Petani, Keluarga, &amp; Pelaku Usaha
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                name: "Budi Santoso",
                role: "Petani Sayur, Lembang",
                quote:
                  "Sejak bergabung di Ruang Panganku, harga jual tomat dan pakcoy kami jauh lebih stabil dan adil. Pesanan restoran masuk rutin setiap minggu.",
              },
              {
                name: "Rina Wijaya",
                role: "Konsumen Rumah Tangga, Jakarta",
                quote:
                  "Langganan Paket Sayur Dapur Rp50.000/minggu sangat membantu keluarga kami. Sayurnya masih segar karena baru dipetik pagi hari.",
              },
              {
                name: "Hendra Kusuma",
                role: "Chef & Pemilik Restoran Nusantara",
                quote:
                  "Fitur pembelian grosir dan RFQ langsung dengan petani memangkas biaya bahan baku dapur restoran kami hingga 18%.",
              },
            ].map((t) => (
              <div
                key={t.name}
                className="bg-white rounded-3xl border border-[#E3E8E2] p-6 flex flex-col justify-between gap-4 shadow-2xs"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-1 text-[#F4C542]">
                    {[...Array(5)].map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm text-[#252A25]/85 leading-relaxed">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>
                <div className="pt-3 border-t border-[#E3E8E2] flex items-center gap-3">
                  <span className="w-10 h-10 rounded-full bg-[#EAF4E7] text-[#245C38] font-bold text-sm flex items-center justify-center">
                    {t.name.charAt(0)}
                  </span>
                  <div>
                    <div className="font-heading font-semibold text-sm text-[#252A25]">
                      {t.name}
                    </div>
                    <div className="text-xs text-gray-500 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-[#4CAF50]" />
                      {t.role}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
