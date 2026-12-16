import React from "react";
import Link from "next/link";
import { Sprout, Mail, Phone, MapPin, Share2, Video, Globe } from "lucide-react";

export function Footer() {
  return (
    <footer id="kontak" className="bg-[#263238] text-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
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
                  RUANG PANGAN
                </span>
                <span className="text-xs text-[#FFB74D]">Agritech Marketplace Indonesia</span>
              </div>
            </div>
            <p className="text-sm text-gray-300 leading-relaxed">
              &ldquo;Dari Tangan Petani, Langsung ke Dapur Anda.&rdquo; Membangun ekosistem pangan
              digital yang adil, transparan, dan berkelanjutan untuk petani lokal Indonesia.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href="#kontak"
                aria-label="Instagram Ruang Pangan"
                className="w-9 h-9 rounded-lg bg-white/10 hover:bg-[#4CAF50] flex items-center justify-center transition-colors"
              >
                <Share2 className="w-4 h-4" />
              </a>
              <a
                href="#kontak"
                aria-label="YouTube Ruang Pangan"
                className="w-9 h-9 rounded-lg bg-white/10 hover:bg-[#4CAF50] flex items-center justify-center transition-colors"
              >
                <Video className="w-4 h-4" />
              </a>
              <a
                href="#kontak"
                aria-label="Website Ruang Pangan"
                className="w-9 h-9 rounded-lg bg-white/10 hover:bg-[#4CAF50] flex items-center justify-center transition-colors"
              >
                <Globe className="w-4 h-4" />
              </a>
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
                <Link href="/register?role=PETANI" className="hover:text-[#FFB74D] transition-colors">
                  Bergabung Sebagai Petani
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
                <span>Jl. Kemang Raya No. 45, Jakarta Selatan 12730, Indonesia</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#4CAF50] shrink-0" />
                <span>+62 21 5550 8899</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#4CAF50] shrink-0" />
                <span>halo@ruangpangan.id</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-400">
          <p>&copy; {new Date().getFullYear()} RUANG PANGAN Indonesia. Hak cipta dilindungi.</p>
          <p>Memberdayakan Petani Lokal &bull; Memperkuat Ketahanan Pangan</p>
        </div>
      </div>
    </footer>
  );
}
