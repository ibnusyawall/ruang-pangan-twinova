"use client";

import React, { useEffect, useRef } from "react";
import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  X,
  CheckCircle2,
  Compass,
  Target,
} from "lucide-react";
import { getRoleLabel } from "@/lib/format";

export interface TourMenuStep {
  tabId?: string;
  menuLabel: string;
  whatFor: string;
  purpose: string;
  quickTip: string;
}

const ROLE_WELCOME: Record<
  string,
  { headline: string; intro: string; steps: Record<string, Omit<TourMenuStep, "tabId" | "menuLabel">> }
> = {
  KONSUMEN: {
    headline: "Selamat Datang di Dashboard Konsumen!",
    intro:
      "Melalui dashboard ini, Anda terhubung langsung dengan kebun petani lokal tanpa perantara tengkulak.",
    steps: {
      katalog: {
        whatFor: "Menjelajahi dan mencari sayur, buah, beras, serta produk hidroponik/organik segar.",
        purpose:
          "Memudahkan Anda menemukan panen terbaru dari petani terdekat dengan harga yang transparan.",
        quickTip: "Gunakan filter kategori atau kolom pencarian untuk memilih bahan dapur hari ini.",
      },
      scan: {
        whatFor: "Memindai QR kemasan hasil panen (atau cek kode batch) untuk melacak asal kebun petani.",
        purpose:
          "Menjamin transparansi Farm-to-Table sehingga Anda tahu persis kebun dan lokasi panen pangan Anda.",
        quickTip: "Di HP, ketuk tombol bulat Scan di tengah navigasi bawah kapan saja.",
      },
      keranjang: {
        whatFor: "Mengatur jumlah belanjaan (kg), alamat rumah, dan memilih metode pembayaran.",
        purpose:
          "Menghitung rincian belanja dan ongkos kirim kurir secara otomatis tanpa biaya tersembunyi.",
        quickTip: "Pastikan alamat pengiriman lengkap agar Mitra Kurir mudah menemukan lokasi Anda.",
      },
      pesanan: {
        whatFor: "Melacak tahapan pesanan mulai dari disiapkan petani hingga diantar kurir.",
        purpose:
          "Memberikan kepastian posisi pengiriman secara real-time sampai pesanan tiba di dapur Anda.",
        quickTip:
          "Setelah pesanan selesai, Anda dapat memberi penilaian bintang secara opsional.",
      },
      langganan: {
        whatFor: "Mengelola Paket Sayur Dapur mingguan otomatis (Rp50.000/minggu).",
        purpose:
          "Menghemat waktu belanja mingguan keluarga sekaligus memberi kepastian serapan panen bagi petani.",
        quickTip: "Anda bebas menjeda atau mengaktifkan kembali jadwal pengiriman kapan saja.",
      },
      favorit: {
        whatFor: "Menyimpan daftar hasil panen dan kebun petani langganan Anda.",
        purpose: "Mempercepat pemesanan ulang produk yang kualitasnya sudah Anda sukai.",
        quickTip: "Klik ikon hati pada kartu produk untuk menyimpannya ke daftar ini.",
      },
      chat: {
        whatFor: "Berkomunikasi langsung dengan petani mitra mengenai ketersediaan atau kualitas panen.",
        purpose:
          "Membangun kedekatan dan transparansi langsung antara keluarga Anda dengan petani produsen.",
        quickTip: "Anda juga bisa berbagi titik lokasi atau foto melalui fitur chat ini.",
      },
    },
  },
  PETANI: {
    headline: "Selamat Datang di Dashboard Petani Mitra!",
    intro:
      "Kelola hasil panen kebun Anda, terima pesanan ritel maupun grosir, dan pantau pendapatan secara transparan.",
    steps: {
      overview: {
        whatFor: "Melihat ringkasan pendapatan bersih, jumlah produk aktif, stok tersisa, dan grafik penjualan.",
        purpose:
          "Membantu Anda memantau perkembangan usaha tani secara cepat dari HP maupun komputer.",
        quickTip: "Perhatikan sisa stok kebun agar komoditas populer tidak kehabisan stok.",
      },
      produk: {
        whatFor: "Menambah hasil panen baru, memperbarui stok (kg), serta mengatur harga eceran & grosir.",
        purpose:
          "Memberikan kendali penuh kepada petani untuk menentukan sendiri harga jual yang adil.",
        quickTip: "Klik tombol '+ Tambah Produk' setiap kali ada jadwal panen baru.",
      },
      pesanan: {
        whatFor: "Memproses pesanan masuk: Terima, Siapkan Produk, hingga Serahkan ke Kurir GOPANG.",
        purpose:
          "Menjaga alur pemenuhan pesanan tetap rapi sehingga hasil panen tiba segar di tangan pembeli.",
        quickTip: "Segera klik 'Terima' saat pesanan masuk agar pembeli mendapat notifikasi otomatis.",
      },
      keuangan: {
        whatFor: "Memantau penjualan kotor, rincian komisi platform (5%), pendapatan bersih, dan pengajuan RFQ.",
        purpose:
          "Menjamin keterbukaan pembagian hasil panen serta membuka peluang kontrak grosir dari restoran/hotel.",
        quickTip: "Tinjau permintaan penawaran harga (RFQ) dari Pembeli Bisnis di bagian bawah menu ini.",
      },
      edukasi: {
        whatFor: "Membandingkan harga pasar harian serta membaca panduan pascapanen dan pengemasan.",
        purpose:
          "Membekali petani dengan referensi harga terkini agar tidak dirugikan fluktuasi tengkulak.",
        quickTip: "Terapkan tips kemasan berventilasi agar kualitas sayur terjaga selama pengantaran.",
      },
      ai: {
        whatFor: "Melihat analisis komoditas yang paling sering dicari dan dibeli di Ruang Pangan.",
        purpose:
          "Membantu Anda merencanakan pola tanam dan stok panen sesuai kebutuhan nyata pasar.",
        quickTip: "Prioritaskan stok pada 3 komoditas teratas menjelang akhir pekan.",
      },
      chat: {
        whatFor: "Berbalas pesan langsung dengan konsumen, pembeli restoran/UMKM, maupun mitra kurir.",
        purpose: "Memperlancar koordinasi penjemputan panen dan negosiasi pasokan.",
        quickTip: "Gunakan tombol 'Bagikan Lokasi' untuk memudahkan kurir menjemput hasil panen.",
      },
    },
  },
  PEMBELI_BISNIS: {
    headline: "Selamat Datang di Dashboard Pembeli Bisnis!",
    intro:
      "Solusi pengadaan bahan baku segar skala grosir untuk UMKM kuliner, katering, restoran, dan hotel.",
    steps: {
      grosir: {
        whatFor: "Memesan komoditas pertanian dalam jumlah besar (MOQ) dengan harga khusus grosir.",
        purpose:
          "Memangkas biaya bahan baku dapur usaha Anda dengan pasokan langsung dari sentra petani.",
        quickTip: "Centang opsi 'Pemesanan Rutin Mingguan' untuk kebutuhan pasokan berkala.",
      },
      rfq: {
        whatFor: "Mengajukan Permintaan Penawaran Harga (Request for Quotation) sesuai target budget & volume.",
        purpose:
          "Memfasilitasi negosiasi harga kontrak langsung dengan petani untuk pengadaan volume besar.",
        quickTip: "Cantumkan jadwal pengiriman rutin pada catatan agar petani dapat menyiapkan kuota panen.",
      },
      invoice: {
        whatFor: "Mengakses riwayat transaksi pengadaan beserta dokumen tagihan (Invoice) siap cetak.",
        purpose: "Mempermudah pembukuan dan administrasi keuangan bisnis kuliner/HoReCa Anda.",
        quickTip: "Gunakan tombol 'Cetak Halaman Invoice' untuk menyimpan bukti transaksi sebagai PDF.",
      },
      pemasok: {
        whatFor: "Menyimpan daftar kebun dan petani mitra andalan bisnis Anda.",
        purpose: "Mempercepat repeat-order bahan baku dari pemasok yang standar mutunya sudah teruji.",
        quickTip: "Tandai produk favorit di katalog agar pemasok otomatis muncul di halaman ini.",
      },
      chat: {
        whatFor: "Koordinasi spesifikasi grade panen dan jadwal kirim langsung dengan petani pemasok.",
        purpose: "Memastikan standar ukuran dan kesegaran bahan baku sesuai kebutuhan dapur profesional.",
        quickTip: "Kirim foto referensi spesifikasi produk jika diperlukan.",
      },
    },
  },
  KURIR: {
    headline: "Selamat Datang di Dashboard Mitra GOPANG!",
    intro:
      "Layanan kurir resmi Ruang Pangan (GOPANG) yang mengantarkan kesegaran panen langsung ke lokasi pembeli.",
    steps: {
      tersedia: {
        whatFor: "Melihat daftar pesanan baru yang siap dijemput lengkap dengan rute & ongkos antar.",
        purpose:
          "Memudahkan Anda memilih tugas pengiriman di area layanan Anda secara fleksibel.",
        quickTip: "Pastikan status ketersediaan di bagian atas berada pada posisi 'Online (Siap Antar)'.",
      },
      aktif: {
        whatFor: "Memperbarui tahapan pengantaran (Produk Diambil -> Dalam Perjalanan -> Selesai) & navigasi peta.",
        purpose:
          "Memberikan pembaruan status otomatis kepada petani dan pembeli sekaligus membuka rute tercepat.",
        quickTip: "Klik 'Buka Peta Navigasi' untuk melihat rute titik jemput kebun ke alamat tujuan.",
      },
      riwayat: {
        whatFor: "Memantau total akumulasi pendapatan ongkos kirim dan daftar pengantaran yang telah tuntas.",
        purpose: "Memberikan catatan penghasilan kemitraan kurir yang jelas dan transparan.",
        quickTip: "Pendapatan otomatis bertambah setiap kali pengiriman dikonfirmasi selesai.",
      },
      chat: {
        whatFor: "Menghubungi petani saat penjemputan atau pembeli saat mendekati titik pengantaran.",
        purpose: "Meminimalkan kendala alamat sehingga pengiriman komoditas segar selalu tepat waktu.",
        quickTip: "Manfaatkan tombol 'Bagikan Lokasi' saat tiba di titik jemput.",
      },
    },
  },
  ADMIN: {
    headline: "Selamat Datang di Pusat Kendali Administrator!",
    intro:
      "Kelola tata kelola ekosistem, verifikasi mitra petani, pengaturan komisi, serta pemantauan integrasi API.",
    steps: {
      overview: {
        whatFor: "Memantau total pengguna, jumlah petani mitra, volume transaksi, dan pertumbuhan omzet.",
        purpose: "Memberikan gambaran kesehatan ekosistem Ruang Pangan secara menyeluruh.",
        quickTip: "Arahkan kursor pada batang grafik untuk melihat nominal omzet bulanan.",
      },
      pengguna: {
        whatFor: "Memverifikasi akun kebun petani mitra dan meninjau seluruh akun terdaftar.",
        purpose:
          "Menjaga kepercayaan pembeli dengan memastikan hanya petani valid yang menyandang lencana Terverifikasi.",
        quickTip: "Klik tombol 'Verifikasi Petani' setelah memeriksa kelengkapan profil kebun.",
      },
      kategori: {
        whatFor: "Menambah dan mengelola pengelompokan kategori komoditas pertanian.",
        purpose: "Menjaga struktur katalog produk tetap rapi seiring bertambahnya jenis hasil tani.",
        quickTip: "Tambahkan kategori musiman baru kapan saja melalui form tambah cepat.",
      },
      transaksi: {
        whatFor: "Memeriksa seluruh pesanan lintas pengguna, komisi platform, dan Audit Log aktivitas sistem.",
        purpose: "Menjamin akuntabilitas transaksi serta meninjau pesan masuk dari formulir Kontak.",
        quickTip: "Cek bagian Audit Log untuk melihat riwayat aktivitas terbaru dan tiket kontak masuk.",
      },
      pengaturan: {
        whatFor: "Mengatur persentase komisi platform, ongkir dasar, serta memantau status koneksi API eksternal.",
        purpose:
          "Menyesuaikan parameter bisnis dan memastikan kesiapan kredensial Midtrans, Xendit, & Google Maps.",
        quickTip: "Status API otomatis berubah menjadi 'Terhubung' setelah variabel .env dilengkapi.",
      },
      chat: {
        whatFor: "Memberikan layanan bantuan langsung kepada petani, pembeli, maupun kurir.",
        purpose: "Mempercepat penyelesaian kendala operasional pengguna di lapangan.",
        quickTip: "Pilih kontak pengguna di panel kiri untuk memulai percakapan bantuan.",
      },
    },
  },
};

export function OnboardingTour({
  open,
  role,
  userName,
  navItems,
  stepIndex,
  onStepChange,
  onClose,
}: {
  open: boolean;
  role: string;
  userName: string;
  navItems: { id: string; label: string }[];
  stepIndex: number;
  onStepChange: (nextStep: number) => void;
  onClose: () => void;
}) {
  const nextBtnRef = useRef<HTMLButtonElement>(null);

  const roleConfig = ROLE_WELCOME[role] || ROLE_WELCOME.KONSUMEN;

  const builtSteps: TourMenuStep[] = [
    {
      tabId: navItems[0]?.id,
      menuLabel: `Pengenalan ${getRoleLabel(role)}`,
      whatFor: roleConfig.intro,
      purpose:
        "Panduan singkat ini akan mengenalkan fungsi dan tujuan setiap menu agar Anda langsung mahir menggunakan dashboard.",
      quickTip: "Klik 'Selanjutnya' untuk melihat fungsi masing-masing menu satu per satu.",
    },
    ...navItems.map((item) => {
      const detail = roleConfig.steps[item.id];
      return {
        tabId: item.id,
        menuLabel: `Menu "${item.label}"`,
        whatFor: detail?.whatFor || `Mengakses fitur ${item.label} pada dashboard Anda.`,
        purpose:
          detail?.purpose ||
          `Memudahkan pengelolaan aktivitas ${item.label.toLowerCase()} secara terstruktur.`,
        quickTip: detail?.quickTip || `Klik menu ${item.label} di navigasi untuk mulai menggunakan.`,
      };
    }),
  ];

  const totalSteps = builtSteps.length;
  const safeIndex = Math.min(Math.max(0, stepIndex), totalSteps - 1);
  const current = builtSteps[safeIndex];
  const isLast = safeIndex === totalSteps - 1;

  // Modern Web Guidance: shift programmatic focus into the tour dialog when opened
  useEffect(() => {
    if (open) {
      nextBtnRef.current?.focus();
    }
  }, [open]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="rp-onboarding-title"
      className="fixed bottom-20 lg:bottom-6 right-4 left-4 sm:left-auto sm:right-6 sm:w-[420px] z-50 bg-white rounded-3xl border-2 border-[#2E7D32] shadow-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200"
    >
      {/* Top Banner */}
      <div className="bg-[#2E7D32] text-white px-5 py-3.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-7 h-7 rounded-lg bg-white/15 text-[#FFB74D] flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </span>
          <div className="truncate">
            <span className="text-[11px] text-green-100 font-medium block leading-none">
              Panduan Awal &bull; Langkah {safeIndex + 1} dari {totalSteps}
            </span>
            <h2 id="rp-onboarding-title" className="font-heading font-bold text-sm truncate mt-0.5">
              {safeIndex === 0 ? `Halo, ${userName.split(" ")[0]}!` : current.menuLabel}
            </h2>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Lewati dan tutup panduan"
          className="p-1 rounded-lg hover:bg-white/15 text-white/90 cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Progress Bar */}
      <div className="h-1.5 bg-[#E8F5E9] w-full">
        <div
          className="h-full bg-[#FFB74D] transition-all duration-300"
          style={{ width: `${Math.round(((safeIndex + 1) / totalSteps) * 100)}%` }}
        />
      </div>

      {/* Body */}
      <div className="p-5 space-y-3.5 text-xs sm:text-sm">
        {safeIndex === 0 && (
          <p className="font-heading font-semibold text-[#2E7D32] text-sm">
            {roleConfig.headline}
          </p>
        )}

        <div className="space-y-2.5">
          <div className="p-3 rounded-2xl bg-[#FAFAFA] border border-[#E0E0E0] space-y-1">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#2E7D32]">
              <Compass className="w-3.5 h-3.5" />
              {safeIndex === 0 ? "Gambaran Dashboard" : "Menu Ini Untuk Apa?"}
            </span>
            <p className="text-xs text-[#263238] leading-relaxed">{current.whatFor}</p>
          </div>

          <div className="p-3 rounded-2xl bg-[#E8F5E9]/55 border border-[#4CAF50]/25 space-y-1">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#2E7D32]">
              <Target className="w-3.5 h-3.5" />
              Tujuannya Apa?
            </span>
            <p className="text-xs text-[#263238] leading-relaxed">{current.purpose}</p>
          </div>
        </div>

        <p className="text-[11px] text-gray-500 leading-relaxed">
          <strong className="text-[#263238]">Tips:</strong> {current.quickTip}
        </p>

        {/* Step Dots */}
        <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#E0E0E0]">
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-semibold text-gray-500 hover:text-[#263238] cursor-pointer"
          >
            Lewati Panduan
          </button>

          <div className="flex items-center gap-2">
            {safeIndex > 0 && (
              <button
                type="button"
                onClick={() => onStepChange(safeIndex - 1)}
                className="px-3 py-2 rounded-xl border border-[#E0E0E0] text-xs font-semibold text-[#263238] hover:bg-[#FAFAFA] inline-flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Sebelumnya</span>
              </button>
            )}

            {isLast ? (
              <button
                ref={nextBtnRef}
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-[#2E7D32] text-white text-xs font-semibold hover:bg-[#256628] inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Mulai Gunakan</span>
              </button>
            ) : (
              <button
                ref={nextBtnRef}
                type="button"
                onClick={() => onStepChange(safeIndex + 1)}
                className="px-4 py-2 rounded-xl bg-[#2E7D32] text-white text-xs font-semibold hover:bg-[#256628] inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <span>Selanjutnya</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
