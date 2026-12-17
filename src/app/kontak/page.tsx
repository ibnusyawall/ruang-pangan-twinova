"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Send,
  CheckCircle2,
  Sprout,
  Building2,
  Truck,
  HelpCircle,
  MessageSquare,
  ArrowRight,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useApp } from "@/components/Providers";

const INQUIRY_CATEGORIES = [
  { id: "Kemitraan Petani", label: "Kemitraan Petani / Kelompok Tani" },
  { id: "Pengadaan Bisnis (HoReCa/UMKM)", label: "Pengadaan Bisnis (UMKM, Restoran, Hotel)" },
  { id: "Layanan Konsumen", label: "Layanan Konsumen & Langganan Sayur" },
  { id: "Pendaftaran Mitra GOPANG", label: "Pendaftaran Mitra Kurir GOPANG" },
  { id: "Pertanyaan Umum", label: "Pertanyaan Umum & Kerja Sama Media" },
];

const REGIONAL_HUBS = [
  {
    name: "Kantor Pusat & Hub Jabodetabek",
    city: "Jakarta Selatan",
    address: "Jl. Kemang Raya No. 45, Bangka, Mampang Prapatan, Jakarta Selatan 12730",
    phone: "+62 21 5550 8899",
    badge: "Kantor Utama",
  },
  {
    name: "Sentra Pengumpulan Panen Jawa Barat",
    city: "Lembang, Bandung Barat",
    address: "Jl. Raya Lembang No. 118, Desa Cikole, Kec. Lembang, Kab. Bandung Barat 40391",
    phone: "+62 22 2789 4411",
    badge: "Hub Petani Sayur & Hidroponik",
  },
  {
    name: "Sentra Organik & Hortikultura Jawa Timur",
    city: "Bumiaji, Kota Batu",
    address: "Jl. Brantas No. 52, Desa Tulungrejo, Kec. Bumiaji, Kota Batu 65336",
    phone: "+62 341 592 330",
    badge: "Hub Buah & Organik",
  },
];

const FAQS = [
  {
    q: "Bagaimana cara petani lokal atau kelompok tani bergabung di Ruang Pangan?",
    a: "Petani dapat langsung mendaftar melalui halaman Daftar dengan memilih peran 'Petani Mitra', atau menghubungi tim pendamping lapangan kami melalui formulir ini untuk dibantu proses verifikasi kebun dan unggah hasil panen.",
  },
  {
    q: "Apakah Ruang Pangan melayani pasokan bahan baku rutin untuk restoran, katering, dan hotel?",
    a: "Ya. Melalui akun Pembeli Bisnis, UMKM kuliner dan HoReCa mendapatkan harga grosir langsung dari petani, fitur Permintaan Penawaran Harga (RFQ), jadwal pengiriman rutin, serta invoice resmi.",
  },
  {
    q: "Berapa lama waktu pengiriman dari kebun hingga sampai ke pembeli?",
    a: "Hasil pertanian dipanen pagi hari sesuai pesanan dan dikirimkan dalam waktu kurang dari 24 jam melalui jaringan Mitra Kurir GOPANG berpendingin maupun reguler.",
  },
  {
    q: "Bagaimana transparansi komisi dan pembayaran untuk petani?",
    a: "Petani menentukan sendiri harga jual per kilogram. Ruang Pangan hanya mengenakan biaya layanan platform yang transparan (5%) untuk operasional sistem dan pencairan dana tercatat otomatis di Dashboard Keuangan Petani.",
  },
];

export default function KontakPage() {
  const { user, showToast } = useApp();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [category, setCategory] = useState(INQUIRY_CATEGORIES[0].id);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [ticketId, setTicketId] = useState<string | null>(null);
  const [selectedHubIndex, setSelectedHubIndex] = useState(0);

  useEffect(() => {
    if (user) {
      setName((prev) => prev || user.name || "");
      setEmail((prev) => prev || user.email || "");
      setPhone((prev) => prev || user.phone || "");
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          category,
          subject,
          message,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Gagal mengirim pesan.");
        setSubmitting(false);
        return;
      }

      setTicketId(data.ticketId || "RP-MSG-OK");
      setSubject("");
      setMessage("");
      showToast("Pesan Anda berhasil dikirim ke tim Ruang Pangan!", "success");
    } catch {
      setError("Terjadi gangguan jaringan. Silakan coba beberapa saat lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA]">
      <Navbar />

      <main className="flex-1">
        {/* Hero Header */}
        <section className="relative overflow-hidden bg-white border-b border-[#E0E0E0]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,#E8F5E9_0%,transparent_60%)] pointer-events-none" />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 relative">
            <div className="max-w-3xl space-y-4">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E8F5E9] text-[#2E7D32] text-xs font-semibold">
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Pusat Kontak &amp; Kemitraan Ruang Pangan</span>
              </span>
              <h1 className="font-heading font-bold text-3xl sm:text-4xl lg:text-5xl text-[#263238] leading-tight">
                Mari Terhubung untuk{" "}
                <span className="text-[#2E7D32]">Ekosistem Pangan yang Lebih Adil</span>
              </h1>
              <p className="text-base text-[#263238]/75 leading-relaxed">
                Punya pertanyaan seputar pesanan, ingin mendaftarkan kelompok tani, atau membutuhkan
                pasokan sayur dan buah segar skala grosir untuk bisnis kuliner Anda? Tim kami siap
                membantu.
              </p>
            </div>

            {/* Quick Channel Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-10">
              <div className="bg-[#FAFAFA] rounded-2xl border border-[#E0E0E0] p-4 flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-xl bg-[#E8F5E9] text-[#2E7D32] flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5" />
                </span>
                <div>
                  <p className="text-xs text-gray-500 font-medium">Telepon &amp; WhatsApp</p>
                  <p className="font-heading font-semibold text-sm text-[#263238] mt-0.5">
                    +62 21 5550 8899
                  </p>
                  <p className="text-xs text-[#2E7D32] font-medium">+62 811 8899 7700 (WA)</p>
                </div>
              </div>

              <div className="bg-[#FAFAFA] rounded-2xl border border-[#E0E0E0] p-4 flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-xl bg-[#E8F5E9] text-[#2E7D32] flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" />
                </span>
                <div>
                  <p className="text-xs text-gray-500 font-medium">Email Resmi</p>
                  <p className="font-heading font-semibold text-sm text-[#263238] mt-0.5">
                    halo@ruangpangan.id
                  </p>
                  <p className="text-xs text-gray-500">mitra@ruangpangan.id</p>
                </div>
              </div>

              <div className="bg-[#FAFAFA] rounded-2xl border border-[#E0E0E0] p-4 flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-xl bg-[#E8F5E9] text-[#2E7D32] flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5" />
                </span>
                <div>
                  <p className="text-xs text-gray-500 font-medium">Jam Layanan</p>
                  <p className="font-heading font-semibold text-sm text-[#263238] mt-0.5">
                    Senin – Sabtu
                  </p>
                  <p className="text-xs text-gray-500">06.00 – 20.00 WIB</p>
                </div>
              </div>

              <div className="bg-[#FAFAFA] rounded-2xl border border-[#E0E0E0] p-4 flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-xl bg-[#FFB74D]/25 text-[#E65100] flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </span>
                <div>
                  <p className="text-xs text-gray-500 font-medium">Jangkauan Distribusi</p>
                  <p className="font-heading font-semibold text-sm text-[#263238] mt-0.5">
                    Jabodetabek, Jabar &amp; Jatim
                  </p>
                  <p className="text-xs text-gray-500">3 Hub Sentra Petani</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Main Content: Contact Form + Regional Hubs */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Form */}
            <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E0E0E0] p-6 sm:p-8 shadow-xs space-y-6">
              <div>
                <h2 className="font-heading font-bold text-xl sm:text-2xl text-[#263238]">
                  Kirim Pesan atau Pengajuan Kerja Sama
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  Isi formulir di bawah ini dan tim kami akan merespons maksimal dalam 1&times;24 jam
                  kerja.
                </p>
              </div>

              {ticketId && (
                <div
                  role="status"
                  className="p-4 rounded-2xl bg-[#E8F5E9] border border-[#4CAF50]/40 text-[#2E7D32] flex items-start gap-3"
                >
                  <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                  <div className="text-xs sm:text-sm space-y-1">
                    <p className="font-semibold">
                      Terima kasih! Pesan Anda telah tercatat dengan nomor tiket{" "}
                      <span className="font-mono underline">{ticketId}</span>.
                    </p>
                    <p className="text-[#263238]/80">
                      Tim Ruang Pangan telah menerima notifikasi pesan Anda dan segera menghubungi
                      melalui email atau WhatsApp.
                    </p>
                  </div>
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium"
                >
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-semibold text-[#263238] mb-1.5"
                    >
                      Nama Lengkap / Instansi
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Contoh: Budi Santoso"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0E0E0] text-sm focus:border-[#2E7D32] outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-semibold text-[#263238] mb-1.5"
                    >
                      Alamat Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nama@email.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0E0E0] text-sm focus:border-[#2E7D32] outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block text-xs font-semibold text-[#263238] mb-1.5"
                    >
                      Nomor HP / WhatsApp
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0812xxxxxxxx"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0E0E0] text-sm focus:border-[#2E7D32] outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-category"
                      className="block text-xs font-semibold text-[#263238] mb-1.5"
                    >
                      Kategori Keperluan
                    </label>
                    <select
                      id="contact-category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0E0E0] text-sm bg-white focus:border-[#2E7D32] outline-none"
                    >
                      {INQUIRY_CATEGORIES.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-xs font-semibold text-[#263238] mb-1.5"
                  >
                    Subjek Pesan
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Contoh: Pengajuan Pasokan Sayur Rutin untuk Restoran"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0E0E0] text-sm focus:border-[#2E7D32] outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-semibold text-[#263238] mb-1.5"
                  >
                    Detail Pesan
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    required
                    minLength={10}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tuliskan kebutuhan komoditas, lokasi kebun/usaha, atau pertanyaan Anda secara rinci..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0E0E0] text-sm focus:border-[#2E7D32] outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto px-7 py-3 rounded-xl bg-[#2E7D32] text-white text-sm font-semibold hover:bg-[#256628] disabled:opacity-50 inline-flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>{submitting ? "Mengirim Pesan..." : "Kirim Pesan Sekarang"}</span>
                </button>
              </form>
            </div>

            {/* Right: Regional Hubs & Role Shortcuts */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white rounded-3xl border border-[#E0E0E0] p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-heading font-bold text-lg text-[#263238]">
                    Kantor &amp; Hub Distribusi Kami
                  </h2>
                  <span className="text-[11px] font-semibold text-[#2E7D32] bg-[#E8F5E9] px-2.5 py-0.5 rounded-full">
                    Klik untuk Peta
                  </span>
                </div>

                {/* Live Interactive Hub Map */}
                <div className="rounded-2xl overflow-hidden border border-[#E0E0E0] h-52 bg-[#E8F5E9]/40">
                  <iframe
                    key={REGIONAL_HUBS[selectedHubIndex].address}
                    title={`Peta Lokasi ${REGIONAL_HUBS[selectedHubIndex].name}`}
                    src={`https://maps.google.com/maps?q=${encodeURIComponent(
                      REGIONAL_HUBS[selectedHubIndex].address
                    )}&t=m&z=14&ie=UTF8&iwloc=near&output=embed`}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="w-full h-full border-0"
                    allowFullScreen
                  />
                </div>

                <div className="space-y-3">
                  {REGIONAL_HUBS.map((hub, idx) => {
                    const active = selectedHubIndex === idx;
                    return (
                      <button
                        key={hub.name}
                        type="button"
                        onClick={() => setSelectedHubIndex(idx)}
                        className={`w-full text-left p-4 rounded-2xl border space-y-1.5 transition-all cursor-pointer ${
                          active
                            ? "bg-[#E8F5E9]/60 border-[#2E7D32] ring-1 ring-[#2E7D32]"
                            : "bg-[#FAFAFA] border-[#E0E0E0] hover:border-[#4CAF50]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white text-[#2E7D32] border border-[#E0E0E0]">
                            {hub.badge}
                          </span>
                          <span className="text-xs text-gray-500 font-medium">{hub.city}</span>
                        </div>
                        <h3 className="font-heading font-semibold text-sm text-[#263238] pt-0.5">
                          {hub.name}
                        </h3>
                        <p className="text-xs text-gray-600 leading-relaxed">{hub.address}</p>
                        <p className="text-xs font-semibold text-[#2E7D32] pt-0.5">{hub.phone}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quick Join Cards */}
              <div className="rounded-3xl bg-[#2E7D32] text-white p-6 space-y-4 shadow-md">
                <h3 className="font-heading font-bold text-lg">
                  Ingin Langsung Bergabung di Ekosistem?
                </h3>
                <p className="text-xs text-green-100 leading-relaxed">
                  Pilih jalur pendaftaran sesuai peran Anda untuk langsung mengakses dashboard
                  masing-masing:
                </p>
                <div className="space-y-2">
                  <Link
                    href="/register?role=PETANI"
                    className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 transition-colors text-xs font-semibold"
                  >
                    <span className="flex items-center gap-2">
                      <Sprout className="w-4 h-4 text-[#FFB74D]" />
                      Daftar Sebagai Petani Mitra
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/register?role=PEMBELI_BISNIS"
                    className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 transition-colors text-xs font-semibold"
                  >
                    <span className="flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-[#FFB74D]" />
                      Daftar Akun Bisnis (UMKM / HoReCa)
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/register?role=KURIR"
                    className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 transition-colors text-xs font-semibold"
                  >
                    <span className="flex items-center gap-2">
                      <Truck className="w-4 h-4 text-[#FFB74D]" />
                      Daftar Sebagai Mitra GOPANG
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="bg-white border-t border-[#E0E0E0] py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-8">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#4CAF50]">
                <HelpCircle className="w-3.5 h-3.5" />
                Pertanyaan Umum (FAQ)
              </span>
              <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#263238] mt-1">
                Jawaban Cepat Seputar Ruang Pangan
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {FAQS.map((item) => (
                <div
                  key={item.q}
                  className="rounded-2xl bg-[#FAFAFA] border border-[#E0E0E0] p-5 space-y-2"
                >
                  <h3 className="font-heading font-semibold text-sm sm:text-base text-[#263238]">
                    {item.q}
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">{item.a}</p>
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
