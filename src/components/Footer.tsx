"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import {
  Mail,
  Phone,
  MapPin,
  Share2,
  Video,
  Globe,
  X,
  Copy,
  Check,
  ExternalLink,
  Play,
  Sprout,
  CheckCircle2,
} from "lucide-react";
import { useApp } from "./Providers";
import { MobileBottomNav } from "./MobileBottomNav";

const VIDEO_EPISODES = [
  {
    id: "profil",
    tag: "Profil Ekosistem",
    duration: "02:45",
    title: "Dari Tangan Petani, Langsung ke Dapur Anda",
    summary:
      "Bagaimana Ruang Pangan memangkas rantai tengkulak agar petani Lembang dan Kota Batu memperoleh harga jual hingga 28% lebih adil.",
    poster: "/images/hero-farmer.jpg",
    highlights: [
      "Panen pagi pukul 05.00 WIB langsung dari kebun mitra terverifikasi",
      "Transparansi harga petani vs harga pasar harian secara real-time",
      "Distribusi langsung ke rumah tangga, UMKM kuliner, restoran, dan hotel",
    ],
  },
  {
    id: "rantai-dingin",
    tag: "Standar Mutu",
    duration: "03:20",
    title: "Sortasi Pascapanen & Pengiriman Kurang dari 24 Jam",
    summary:
      "Proses penyortiran, pengemasan ramah lingkungan berventilasi, dan pengantaran oleh Mitra Kurir GOPANG.",
    poster: "/images/fresh-harvest-crate.jpg",
    highlights: [
      "Bebas residu berlebih dengan kategori khusus Organik & Hidroponik",
      "Kemasan krat & kertas kraft menjaga kelembapan alami sayuran daun",
      "Pelacakan status kurir bertahap dari kebun hingga pintu dapur",
    ],
  },
];

const ECOSYSTEM_HUBS = [
  {
    region: "DKI Jakarta & Jabodetabek",
    hub: "Hub Distribusi Kemang, Jakarta Selatan",
    status: "Beroperasi Aktif (06.00 – 20.00 WIB)",
    farmers: "42 Kelompok Tani Terhubung",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Kemang+Raya+45+Jakarta+Selatan",
  },
  {
    region: "Jawa Barat (Dataran Tinggi)",
    hub: "Sentra Sayur & Hidroponik Cikole, Lembang",
    status: "Panen Pagi Setiap Hari",
    farmers: "65 Petani Sayur & Hidroponik",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Cikole+Lembang+Bandung+Barat",
  },
  {
    region: "Jawa Timur (Hortikultura)",
    hub: "Sentra Buah & Organik Bumiaji, Kota Batu",
    status: "Panen Pagi Setiap Hari",
    farmers: "50 Petani Apel, Jeruk & Sayur Organik",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Bumiaji+Kota+Batu+Jawa+Timur",
  },
];

export function Footer() {
  const { showToast } = useApp();

  const shareDialogRef = useRef<HTMLDialogElement>(null);
  const videoDialogRef = useRef<HTMLDialogElement>(null);
  const globeDialogRef = useRef<HTMLDialogElement>(null);

  const [copied, setCopied] = useState(false);
  const [shareUrl, setShareUrl] = useState("http://localhost:3000");
  const [activeEpisodeId, setActiveEpisodeId] = useState(VIDEO_EPISODES[0].id);
  const [playingPreview, setPlayingPreview] = useState(false);

  React.useEffect(() => {
    setShareUrl(window.location.origin);
  }, []);

  const activeEpisode =
    VIDEO_EPISODES.find((ep) => ep.id === activeEpisodeId) || VIDEO_EPISODES[0];

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      showToast("Tautan Ruang Pangan berhasil disalin!", "success");
      setTimeout(() => setCopied(false), 2500);
    } catch {
      showToast("Gagal menyalin tautan.", "error");
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: "RUANG PANGAN — Dari Tangan Petani, Langsung ke Dapur Anda",
          text: "Belanja hasil pertanian segar langsung dari petani lokal Indonesia tanpa tengkulak.",
          url: shareUrl,
        });
        return;
      } catch {
        // user cancelled or unsupported fallback to modal
      }
    }
    shareDialogRef.current?.showModal();
  };

  const shareText = encodeURIComponent(
    "Belanja sayur & buah segar langsung dari petani lokal di RUANG PANGAN — Dari Tangan Petani, Langsung ke Dapur Anda! "
  );

  return (
    <>
      <footer id="kontak" className="bg-[#1F2721] text-white mt-auto relative">
        {/* Subtle Organic Wave Top Transition (Desktop Reference 2 Aesthetic) */}
        <div className="w-full overflow-hidden leading-none bg-[#FFFDF5]">
          <svg
            viewBox="0 0 1440 48"
            height="36"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="w-full h-7 sm:h-9 block"
            preserveAspectRatio="none"
          >
            <path
              d="M0 24C240 52 480 0 720 20C960 40 1200 4 1440 24V48H0V24Z"
              fill="#1F2721"
            />
          </svg>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-24 md:pb-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <img
                src="/images/logo-mark.png"
                alt="Logo Ruang Pangan"
                className="w-10 h-10 rounded-xl object-contain bg-white p-0.5"
              />
              <div>
                <span className="font-heading font-bold text-lg tracking-tight block">
                  RUANG PANGANKU
                </span>
                <span className="text-xs text-[#F4C542]">Fresh Organic Agritech Indonesia</span>
              </div>
            </div>
            <p className="text-sm text-gray-300 leading-relaxed">
              &ldquo;Dari Tangan Petani, Langsung ke Dapur Anda.&rdquo; Membangun ekosistem pangan
              digital yang adil, transparan, dan berkelanjutan untuk petani lokal Indonesia.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => shareDialogRef.current?.showModal()}
                title="Bagikan & Media Sosial Ruang Pangan"
                aria-label="Bagikan & Media Sosial Ruang Pangan"
                className="w-9 h-9 rounded-lg bg-white/10 hover:bg-[#4CAF50] flex items-center justify-center transition-colors cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlayingPreview(false);
                  videoDialogRef.current?.showModal();
                }}
                title="Tonton Video Profil & Edukasi Petani"
                aria-label="Tonton Video Profil & Edukasi Petani"
                className="w-9 h-9 rounded-lg bg-white/10 hover:bg-[#4CAF50] flex items-center justify-center transition-colors cursor-pointer"
              >
                <Video className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => globeDialogRef.current?.showModal()}
                title="Jaringan Hub & Ekosistem Nasional"
                aria-label="Jaringan Hub & Ekosistem Nasional"
                className="w-9 h-9 rounded-lg bg-white/10 hover:bg-[#4CAF50] flex items-center justify-center transition-colors cursor-pointer"
              >
                <Globe className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Tentang & Ekosistem */}
          <div>
            <h3 className="font-heading font-semibold text-base mb-4 text-white">
              Tentang Ruang Pangan
            </h3>
            <ul className="space-y-2.5 text-sm text-gray-300">
              <li>
                <Link href="/#tentang" className="hover:text-[#FFB74D] transition-colors">
                  Visi &amp; Misi Kami
                </Link>
              </li>
              <li>
                <Link href="/produk" className="hover:text-[#FFB74D] transition-colors">
                  Jelajahi Hasil Panen
                </Link>
              </li>
              <li>
                <Link href="/harga-pasar" className="hover:text-[#FFB74D] transition-colors">
                  Harga Pasar Harian
                </Link>
              </li>
              <li>
                <Link href="/komunitas" className="hover:text-[#FFB74D] transition-colors">
                  Ruang Komunitas &amp; Edukasi
                </Link>
              </li>
              <li>
                <Link
                  href="/mitra-petani"
                  className="hover:text-[#FFB74D] transition-colors"
                >
                  Bergabung Sebagai Petani
                </Link>
              </li>
              <li>
                <Link
                  href="/mitra-gopang"
                  className="hover:text-[#FFB74D] transition-colors"
                >
                  Gabung Mitra Kurir GOPANG
                </Link>
              </li>
            </ul>
          </div>

          {/* Bantuan & Legal */}
          <div>
            <h3 className="font-heading font-semibold text-base mb-4 text-white">
              Bantuan &amp; Kebijakan
            </h3>
            <ul className="space-y-2.5 text-sm text-gray-300">
              <li>
                <Link href="/#cara-kerja" className="hover:text-[#FFB74D] transition-colors">
                  Pusat Bantuan &amp; Cara Kerja
                </Link>
              </li>
              <li>
                <Link href="/kontak" className="hover:text-[#FFB74D] transition-colors">
                  Hubungi Kami &amp; Kemitraan
                </Link>
              </li>
              <li>
                <Link href="/komunitas#donasi" className="hover:text-[#FFB74D] transition-colors">
                  Ruang Donasi Pangan
                </Link>
              </li>
              <li>
                <Link href="/kebijakan-privasi" className="hover:text-[#FFB74D] transition-colors">
                  Kebijakan Privasi
                </Link>
              </li>
              <li>
                <Link href="/syarat-ketentuan" className="hover:text-[#FFB74D] transition-colors">
                  Syarat dan Ketentuan
                </Link>
              </li>
            </ul>
          </div>

          {/* Kontak */}
          <div>
            <h3 className="font-heading font-semibold text-base mb-4 text-white">Hubungi Kami</h3>
            <ul className="space-y-3 text-sm text-gray-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#4CAF50] shrink-0 mt-0.5" />
                <a
                  href="https://www.google.com/maps/search/?api=1&query=Jl.+Kemang+Raya+No.+45+Jakarta+Selatan"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#FFB74D] transition-colors"
                >
                  Jl. Kemang Raya No. 45, Jakarta Selatan 12730, Indonesia
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#4CAF50] shrink-0" />
                <a href="tel:+622155508899" className="hover:text-[#FFB74D] transition-colors">
                  +62 21 5550 8899
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#4CAF50] shrink-0" />
                <a
                  href="mailto:halo@ruangpangan.id"
                  className="hover:text-[#FFB74D] transition-colors"
                >
                  halo@ruangpangan.id
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-400">
          <p>&copy; {new Date().getFullYear()} RUANG PANGAN Indonesia. Hak cipta dilindungi.</p>
          <p>Memberdayakan Petani Lokal &bull; Memperkuat Ketahanan Pangan</p>
        </div>
      </div>

      {/* 1. DIALOG BAGIKAN & MEDIA SOSIAL */}
      <dialog
        ref={shareDialogRef}
        aria-labelledby="share-dialog-title"
        className="rounded-3xl border border-[#E0E0E0] p-0 w-full max-w-md m-auto shadow-2xl bg-white text-[#263238]"
      >
        <div className="p-5 border-b border-[#E0E0E0] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[#E8F5E9] text-[#2E7D32] flex items-center justify-center">
              <Share2 className="w-4 h-4" />
            </span>
            <h3 id="share-dialog-title" className="font-heading font-bold text-base">
              Bagikan &amp; Media Sosial
            </h3>
          </div>
          <button
            type="button"
            onClick={() => shareDialogRef.current?.close()}
            aria-label="Tutup"
            className="p-1.5 rounded-lg hover:bg-gray-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-xs text-gray-600 leading-relaxed">
            Ajak keluarga, rekan bisnis kuliner, dan petani lokal bergabung ke ekosistem Ruang
            Pangan Indonesia.
          </p>

          {/* Copy Link */}
          <div className="flex items-center gap-2 p-2 rounded-xl bg-[#FAFAFA] border border-[#E0E0E0]">
            <input
              type="text"
              readOnly
              value={shareUrl}
              aria-label="Tautan Ruang Pangan"
              className="flex-1 bg-transparent text-xs text-gray-700 px-2 outline-none font-mono"
            />
            <button
              type="button"
              onClick={handleCopyLink}
              className="px-3 py-1.5 rounded-lg bg-[#2E7D32] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#256628] cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? "Tersalin" : "Salin"}</span>
            </button>
          </div>

          {/* Share & Official Social Links */}
          <div className="grid grid-cols-2 gap-2.5 text-xs font-semibold">
            <a
              href={`https://wa.me/?text=${shareText}${encodeURIComponent(shareUrl)}`}
              target="_blank"
              rel="noreferrer"
              className="p-3 rounded-xl border border-[#E0E0E0] hover:border-[#2E7D32] hover:bg-[#E8F5E9]/50 flex items-center justify-between transition-colors"
            >
              <span>Bagikan WhatsApp</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#2E7D32]" />
            </a>
            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noreferrer"
              className="p-3 rounded-xl border border-[#E0E0E0] hover:border-[#2E7D32] hover:bg-[#E8F5E9]/50 flex items-center justify-between transition-colors"
            >
              <span>Instagram Resmi</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#2E7D32]" />
            </a>
            <a
              href="https://www.tiktok.com/"
              target="_blank"
              rel="noreferrer"
              className="p-3 rounded-xl border border-[#E0E0E0] hover:border-[#2E7D32] hover:bg-[#E8F5E9]/50 flex items-center justify-between transition-colors"
            >
              <span>TikTok Edukasi Tani</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#2E7D32]" />
            </a>
            <button
              type="button"
              onClick={handleNativeShare}
              className="p-3 rounded-xl border border-[#E0E0E0] hover:border-[#2E7D32] hover:bg-[#E8F5E9]/50 flex items-center justify-between transition-colors cursor-pointer"
            >
              <span>Bagikan Cepat</span>
              <Share2 className="w-3.5 h-3.5 text-[#2E7D32]" />
            </button>
          </div>
        </div>
      </dialog>

      {/* 2. DIALOG VIDEO PROFIL & EDUKASI */}
      <dialog
        ref={videoDialogRef}
        aria-labelledby="video-dialog-title"
        className="rounded-3xl border border-[#E0E0E0] p-0 w-full max-w-2xl m-auto shadow-2xl bg-white text-[#263238]"
      >
        <div className="p-5 border-b border-[#E0E0E0] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[#E8F5E9] text-[#2E7D32] flex items-center justify-center">
              <Video className="w-4 h-4" />
            </span>
            <div>
              <h3 id="video-dialog-title" className="font-heading font-bold text-base">
                Ruang Pangan TV &amp; Cerita Kebun
              </h3>
              <p className="text-[11px] text-gray-500">
                Dokumentasi panen petani lokal &amp; edukasi rantai pasok
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => videoDialogRef.current?.close()}
            aria-label="Tutup"
            className="p-1.5 rounded-lg hover:bg-gray-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Interactive Story Player */}
          <div className="relative rounded-2xl overflow-hidden border border-[#E0E0E0] bg-[#263238] aspect-video">
            <img
              src={activeEpisode.poster}
              alt={activeEpisode.title}
              className={`w-full h-full object-cover transition-all duration-500 ${
                playingPreview ? "scale-105 brightness-50" : "brightness-75"
              }`}
            />
            <div className="absolute inset-0 p-5 flex flex-col justify-between bg-gradient-to-t from-black/80 via-black/30 to-transparent text-white">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-full bg-[#2E7D32] text-[11px] font-semibold">
                  {activeEpisode.tag}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-black/50 text-[11px] font-mono">
                  {activeEpisode.duration}
                </span>
              </div>

              {!playingPreview ? (
                <div className="my-auto flex flex-col items-center text-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPlayingPreview(true)}
                    aria-label="Putar Tayangan Ringkas"
                    className="w-14 h-14 rounded-full bg-[#FFB74D] text-[#263238] flex items-center justify-center shadow-lg hover:scale-105 transition-transform cursor-pointer"
                  >
                    <Play className="w-6 h-6 fill-current ml-0.5" />
                  </button>
                  <span className="text-xs font-semibold text-white/90">
                    Putar Ringkasan Visual
                  </span>
                </div>
              ) : (
                <div className="my-auto bg-black/65 backdrop-blur-xs rounded-2xl p-4 space-y-2 border border-white/15">
                  <p className="text-xs font-semibold text-[#FFB74D]">
                    Sedang Menampilkan Sorotan Episode:
                  </p>
                  <ul className="space-y-1.5 text-xs text-gray-100">
                    {activeEpisode.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#4CAF50] shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div>
                <h4 className="font-heading font-bold text-base sm:text-lg">
                  {activeEpisode.title}
                </h4>
                <p className="text-xs text-gray-200 line-clamp-2 mt-0.5">
                  {activeEpisode.summary}
                </p>
              </div>
            </div>
          </div>

          {/* Episode Switcher */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {VIDEO_EPISODES.map((ep) => (
              <button
                key={ep.id}
                type="button"
                onClick={() => {
                  setActiveEpisodeId(ep.id);
                  setPlayingPreview(false);
                }}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  activeEpisodeId === ep.id
                    ? "border-[#2E7D32] bg-[#E8F5E9]/60"
                    : "border-[#E0E0E0] hover:bg-[#FAFAFA]"
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-semibold text-[#2E7D32]">
                  <span>{ep.tag}</span>
                  <span>{ep.duration}</span>
                </div>
                <p className="font-heading font-semibold text-xs text-[#263238] mt-1 line-clamp-1">
                  {ep.title}
                </p>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E0E0E0]">
            <Link
              href="/komunitas"
              onClick={() => videoDialogRef.current?.close()}
              className="text-xs font-semibold text-[#2E7D32] hover:underline"
            >
              Buka Ruang Edukasi Petani &rarr;
            </Link>
            <a
              href="https://www.youtube.com/"
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2 rounded-xl bg-[#2E7D32] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#256628]"
            >
              <span>Kanal YouTube Ruang Pangan</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </dialog>

      {/* 3. DIALOG GLOBE / JARINGAN EKOSISTEM NASIONAL */}
      <dialog
        ref={globeDialogRef}
        aria-labelledby="globe-dialog-title"
        className="rounded-3xl border border-[#E0E0E0] p-0 w-full max-w-lg m-auto shadow-2xl bg-white text-[#263238]"
      >
        <div className="p-5 border-b border-[#E0E0E0] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[#E8F5E9] text-[#2E7D32] flex items-center justify-center">
              <Globe className="w-4 h-4" />
            </span>
            <div>
              <h3 id="globe-dialog-title" className="font-heading font-bold text-base">
                Jaringan Ekosistem Ruang Pangan
              </h3>
              <p className="text-[11px] text-gray-500">
                Wilayah operasional: Indonesia (ID) &bull; Mata Uang: Rupiah (IDR)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => globeDialogRef.current?.close()}
            aria-label="Tutup"
            className="p-1.5 rounded-lg hover:bg-gray-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="space-y-3">
            {ECOSYSTEM_HUBS.map((item) => (
              <div
                key={item.region}
                className="p-3.5 rounded-2xl bg-[#FAFAFA] border border-[#E0E0E0] flex items-start justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#2E7D32]">
                    <Sprout className="w-3.5 h-3.5" />
                    <span>{item.region}</span>
                  </div>
                  <p className="font-semibold text-sm text-[#263238]">{item.hub}</p>
                  <p className="text-[11px] text-gray-500">
                    {item.status} &bull; {item.farmers}
                  </p>
                </div>
                <a
                  href={item.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-2.5 py-1.5 rounded-lg border border-[#E0E0E0] bg-white text-[11px] font-semibold text-[#2E7D32] hover:bg-[#E8F5E9] shrink-0 inline-flex items-center gap-1"
                >
                  <span>Peta</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-[#E0E0E0] flex items-center justify-between">
            <Link
              href="/harga-pasar"
              onClick={() => globeDialogRef.current?.close()}
              className="text-xs font-semibold text-[#2E7D32] hover:underline"
            >
              Pantau Harga Pasar Nasional &rarr;
            </Link>
            <Link
              href="/kontak"
              onClick={() => globeDialogRef.current?.close()}
              className="px-4 py-2 rounded-xl bg-[#2E7D32] text-white text-xs font-semibold hover:bg-[#256628]"
            >
              Ajukan Buka Hub Baru
            </Link>
          </div>
        </div>
      </dialog>
      </footer>
      <MobileBottomNav />
    </>
  );
}
