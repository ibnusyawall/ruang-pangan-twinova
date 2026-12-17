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
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";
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
    <div className="min-h-screen flex flex-col bg-[#FAFAFA]">
      <Navbar />

      <main className="flex-1">
        {/* B. HERO SECTION */}
        <section id="beranda" className="relative overflow-hidden bg-white border-b border-[#E0E0E0]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,#E8F5E9_0%,transparent_55%)] pointer-events-none" />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 relative">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-6 space-y-6">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E8F5E9] text-[#2E7D32] text-xs font-semibold">
                  <Sprout className="w-4 h-4" />
                  <span>Ekosistem Agritech Indonesia &bull; Tanpa Tengkulak</span>
                </div>

                <h1 className="font-heading font-bold text-3xl sm:text-4xl lg:text-5xl text-[#263238] leading-tight tracking-tight">
                  Panen Lebih Bernilai,{" "}
                  <span className="text-[#2E7D32]">Pangan Lebih Mudah Didapat.</span>
                </h1>

                <p className="text-base sm:text-lg text-[#263238]/75 leading-relaxed max-w-xl">
                  Temukan hasil pertanian segar langsung dari petani lokal. Dukung petani Indonesia
                  dan nikmati harga yang lebih transparan.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link
                    href="/produk"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#2E7D32] text-white font-semibold text-sm hover:bg-[#256628] transition-all shadow-md hover:shadow-lg"
                  >
                    <span>Belanja Sekarang</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/register?role=PETANI"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border-2 border-[#2E7D32] text-[#2E7D32] font-semibold text-sm hover:bg-[#E8F5E9] transition-colors"
                  >
                    <span>Bergabung sebagai Petani</span>
                  </Link>
                </div>

                <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[#E0E0E0]/80 max-w-lg">
                  <div>
                    <div className="font-heading font-bold text-xl sm:text-2xl text-[#2E7D32]">
                      100%
                    </div>
                    <div className="text-xs text-gray-500">Langsung dari Kebun</div>
                  </div>
                  <div>
                    <div className="font-heading font-bold text-xl sm:text-2xl text-[#2E7D32]">
                      +28%
                    </div>
                    <div className="text-xs text-gray-500">Margin Lebih Adil</div>
                  </div>
                  <div>
                    <div className="font-heading font-bold text-xl sm:text-2xl text-[#2E7D32]">
                      &lt; 24 Jam
                    </div>
                    <div className="text-xs text-gray-500">Panen ke Dapur</div>
                  </div>
                </div>
              </div>

              {/* Hero Visual */}
              <div className="lg:col-span-6 relative">
                <div className="relative rounded-3xl overflow-hidden shadow-xl border border-[#E0E0E0] bg-[#E8F5E9]">
                  <img
                    src="/images/hero-farmer.jpg"
                    alt="Petani Indonesia memanen sayuran segar di kebun dataran tinggi"
                    className="w-full h-[320px] sm:h-[420px] object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#263238]/60 via-transparent to-transparent" />

                  {/* Floating Dashboard Preview Card */}
                  <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:w-80 bg-white/95 backdrop-blur-md rounded-2xl p-4 shadow-lg border border-white/60">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-semibold text-[#2E7D32] bg-[#E8F5E9] px-2.5 py-0.5 rounded-full">
                        Harga Pasar Langsung
                      </span>
                      <span className="text-[11px] text-gray-500">Update Hari Ini</span>
                    </div>
                    <div className="space-y-1.5">
                      {marketPrices.map((mp) => (
                        <div
                          key={mp.id}
                          className="flex items-center justify-between text-xs border-b border-gray-100 last:border-0 pb-1 last:pb-0"
                        >
                          <span className="font-medium text-[#263238]">{mp.commodityName}</span>
                          <span className="font-bold text-[#2E7D32]">
                            {formatRupiah(mp.farmerPrice)}/kg
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Floating Freshness Badge */}
                  <div className="hidden sm:flex absolute top-4 right-4 bg-white/95 backdrop-blur-md rounded-2xl px-3.5 py-2.5 shadow-md items-center gap-2.5 border border-white/60">
                    <span className="w-8 h-8 rounded-xl bg-[#FFB74D]/25 text-[#E65100] flex items-center justify-center">
                      <Sparkles className="w-4 h-4" />
                    </span>
                    <div className="leading-tight">
                      <span className="text-xs font-bold text-[#263238] block">
                        Paket Sayur Dapur
                      </span>
                      <span className="text-[11px] text-[#2E7D32] font-semibold">
                        Rp50.000 / Minggu
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* C. KATEGORI PRODUK */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#4CAF50]">
                Kategori Pilihan
              </span>
              <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#263238] mt-1">
                Jelajahi Hasil Panen Nusantara
              </h2>
            </div>
            <Link
              href="/produk"
              className="text-sm font-semibold text-[#2E7D32] hover:underline inline-flex items-center gap-1"
            >
              <span>Lihat Semua Kategori</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/produk?category=${cat.slug}`}
                className="group bg-white rounded-2xl border border-[#E0E0E0] p-5 hover:border-[#2E7D32] hover:shadow-md transition-all flex flex-col items-start gap-3"
              >
                <span className="w-12 h-12 rounded-2xl bg-[#E8F5E9] text-[#2E7D32] group-hover:bg-[#2E7D32] group-hover:text-white transition-colors flex items-center justify-center">
                  {CATEGORY_ICONS[cat.slug] || <Sprout className="w-6 h-6" />}
                </span>
                <div>
                  <h3 className="font-heading font-semibold text-sm sm:text-base text-[#263238]">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {cat._count.products} produk tersedia
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* D. PRODUK UNGGULAN */}
        <section id="produk-unggulan" className="bg-white border-y border-[#E0E0E0] py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#4CAF50]">
                  Panen Hari Ini
                </span>
                <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#263238] mt-1">
                  Produk Unggulan Langsung dari Petani
                </h2>
              </div>
              <Link
                href="/produk"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#E8F5E9] text-[#2E7D32] text-sm font-semibold hover:bg-[#2E7D32] hover:text-white transition-colors"
              >
                <span>Jelajahi Katalog Lengkap</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>

        {/* E. CARA KERJA */}
        <section id="cara-kerja" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#4CAF50]">
              Alur Transparan
            </span>
            <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#263238] mt-1">
              Cara Kerja Ruang Pangan
            </h2>
            <p className="text-sm text-gray-600 mt-2">
              Dari kebun petani ke meja makan Anda dalam 5 langkah mudah tanpa perantara.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {[
              {
                step: "01",
                title: "Petani Mengunggah Panen",
                desc: "Petani lokal mencatat stok, tanggal panen, dan harga jual yang adil.",
                icon: <UploadCloud className="w-5 h-5" />,
              },
              {
                step: "02",
                title: "Pembeli Menemukan Produk",
                desc: "Konsumen atau UMKM memilih hasil tani segar sesuai lokasi terdekat.",
                icon: <Search className="w-5 h-5" />,
              },
              {
                step: "03",
                title: "Pembeli Memesan",
                desc: "Checkout praktis dengan pilihan pembayaran transparan.",
                icon: <ShoppingBag className="w-5 h-5" />,
              },
              {
                step: "04",
                title: "Petani Menyiapkan",
                desc: "Hasil panen dipetik, disortir, dan dikemas rapi untuk menjaga kesegaran.",
                icon: <PackageCheck className="w-5 h-5" />,
              },
              {
                step: "05",
                title: "GOPANG Mengantarkan",
                desc: "Mitra kurir GOPANG mengantar langsung dengan pelacakan status real-time.",
                icon: <Truck className="w-5 h-5" />,
              },
            ].map((item) => (
              <div
                key={item.step}
                className="bg-white rounded-2xl border border-[#E0E0E0] p-5 relative flex flex-col gap-3 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between">
                  <span className="w-10 h-10 rounded-xl bg-[#E8F5E9] text-[#2E7D32] flex items-center justify-center">
                    {item.icon}
                  </span>
                  <span className="font-heading font-bold text-2xl text-[#E0E0E0]">
                    {item.step}
                  </span>
                </div>
                <h3 className="font-heading font-semibold text-base text-[#263238]">
                  {item.title}
                </h3>
                <p className="text-xs text-gray-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* F. SECTION KEUNGGULAN */}
        <section id="tentang" className="bg-[#E8F5E9]/60 border-y border-[#E0E0E0] py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-5 space-y-5">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#2E7D32]">
                  Mengapa Ruang Pangan?
                </span>
                <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#263238]">
                  Ekosistem Pangan yang Adil bagi Petani dan Pembeli
                </h2>
                <p className="text-sm text-[#263238]/80 leading-relaxed">
                  Kami memangkas rantai distribusi panjang agar petani Indonesia memperoleh nilai
                  jual yang layak, sementara rumah tangga dan pelaku usaha kuliner mendapatkan bahan
                  pangan segar berkualitas.
                </p>
                <div className="rounded-2xl overflow-hidden border border-[#E0E0E0] shadow-md">
                  <img
                    src="/images/fresh-harvest-crate.jpg"
                    alt="Peti kayu berisi hasil panen segar petani lokal"
                    className="w-full h-56 object-cover"
                  />
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  {
                    title: "Langsung dari Petani",
                    desc: "Terhubung langsung dengan kebun terverifikasi tanpa perantara tengkulak.",
                    icon: <Sprout className="w-5 h-5" />,
                  },
                  {
                    title: "Harga Transparan",
                    desc: "Pantau harga pasar harian dan lihat rincian harga petani secara terbuka.",
                    icon: <TrendingUp className="w-5 h-5" />,
                  },
                  {
                    title: "Produk Lebih Segar",
                    desc: "Dipetik sesuai pesanan sehingga nutrisi dan kesegaran terjaga maksimal.",
                    icon: <Sparkles className="w-5 h-5" />,
                  },
                  {
                    title: "Mendukung Petani Lokal",
                    desc: "Setiap transaksi membantu meningkatkan kesejahteraan petani Nusantara.",
                    icon: <ShieldCheck className="w-5 h-5" />,
                  },
                  {
                    title: "Distribusi Lebih Efisien",
                    desc: "Didukung kurir GOPANG terintegrasi untuk pengiriman ritel maupun grosir.",
                    icon: <Truck className="w-5 h-5" />,
                  },
                  {
                    title: "Siap untuk UMKM & HoReCa",
                    desc: "Fitur pembelian grosir, pemesanan rutin, dan negosiasi harga (RFQ).",
                    icon: <CheckCircle2 className="w-5 h-5" />,
                  },
                ].map((adv) => (
                  <div
                    key={adv.title}
                    className="bg-white rounded-2xl border border-[#E0E0E0] p-5 space-y-2.5"
                  >
                    <span className="w-10 h-10 rounded-xl bg-[#E8F5E9] text-[#2E7D32] flex items-center justify-center">
                      {adv.icon}
                    </span>
                    <h3 className="font-heading font-semibold text-base text-[#263238]">
                      {adv.title}
                    </h3>
                    <p className="text-xs text-gray-600 leading-relaxed">{adv.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* G. SECTION BERGABUNG PETANI */}
        <section id="gabung-petani" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="rounded-3xl bg-[#2E7D32] text-white p-8 sm:p-12 relative overflow-hidden shadow-xl">
            <div className="absolute right-0 top-0 w-72 h-72 bg-[#4CAF50]/30 rounded-full blur-3xl pointer-events-none" />
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-8 space-y-4">
                <span className="inline-block px-3 py-1 rounded-full bg-white/15 text-[#FFB74D] text-xs font-semibold">
                  Untuk Petani &amp; Kelompok Tani Indonesia
                </span>
                <h2 className="font-heading font-bold text-2xl sm:text-3xl lg:text-4xl leading-snug">
                  Jual Hasil Panen Anda Langsung ke Ribuan Pembeli &amp; Bisnis Kuliner
                </h2>
                <p className="text-sm sm:text-base text-green-100 max-w-2xl leading-relaxed">
                  Kelola stok panen langsung dari HP, pantau harga pasar harian, dapatkan rekomendasi
                  permintaan pasar, dan terima pembayaran dengan komisi yang transparan.
                </p>
              </div>
              <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3">
                <Link
                  href="/register?role=PETANI"
                  className="px-6 py-3.5 rounded-xl bg-[#FFB74D] text-[#263238] font-bold text-sm text-center hover:bg-[#ffa726] transition-colors shadow-md"
                >
                  Daftar Sebagai Petani
                </Link>
                <Link
                  href="/register?role=KURIR"
                  className="px-6 py-3.5 rounded-xl bg-white/15 text-white font-semibold text-sm text-center hover:bg-white/25 transition-colors border border-white/20"
                >
                  Gabung Mitra GOPANG
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* H. TESTIMONI PENGGUNA */}
        <section className="bg-white border-t border-[#E0E0E0] py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-xl mx-auto mb-10">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#4CAF50]">
                Suara Ekosistem
              </span>
              <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#263238] mt-1">
                Dipercaya Petani, Keluarga, &amp; Pelaku Usaha
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  name: "Budi Santoso",
                  role: "Petani Sayur, Lembang",
                  quote:
                    "Sejak bergabung di Ruang Pangan, harga jual tomat dan pakcoy kami jauh lebih stabil dan adil. Pesanan dari restoran di Jakarta masuk rutin setiap minggu.",
                },
                {
                  name: "Rina Wijaya",
                  role: "Konsumen Rumah Tangga, Jakarta",
                  quote:
                    "Langganan Paket Sayur Dapur Rp50.000/minggu sangat membantu keluarga kami. Sayurnya masih sangat segar karena baru dipetik pagi hari.",
                },
                {
                  name: "Hendra Kusuma",
                  role: "Chef & Pemilik Restoran Nusantara",
                  quote:
                    "Fitur pembelian grosir dan negosiasi harga langsung dengan petani memangkas biaya bahan baku dapur restoran kami hingga 18%.",
                },
              ].map((t) => (
                <div
                  key={t.name}
                  className="bg-[#FAFAFA] rounded-2xl border border-[#E0E0E0] p-6 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-1 text-[#FFB74D]">
                      {[...Array(5)].map((_, idx) => (
                        <Star key={idx} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                    <p className="text-sm text-[#263238]/85 leading-relaxed">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                  </div>
                  <div className="pt-3 border-t border-[#E0E0E0] flex items-center gap-3">
                    <span className="w-10 h-10 rounded-full bg-[#E8F5E9] text-[#2E7D32] font-bold text-sm flex items-center justify-center">
                      {t.name.charAt(0)}
                    </span>
                    <div>
                      <div className="font-heading font-semibold text-sm text-[#263238]">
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
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
