"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Sprout, KeyRound } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [step, setStep] = useState<"request" | "reset" | "done">("request");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Gagal memproses.");
      return;
    }
    setMessage(data.message);
    if (data.demoResetToken) {
      setToken(data.demoResetToken);
    }
    setStep("reset");
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, newPassword }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Gagal mereset kata sandi.");
      return;
    }
    setMessage(data.message);
    setStep("done");
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col justify-center py-12 px-4">
      <div className="sm:mx-auto sm:w-full sm:max-w-md bg-white rounded-3xl border border-[#E0E0E0] p-6 sm:p-8 shadow-sm space-y-5">
        <div className="flex items-center gap-2.5">
          <img
            src="/images/logo-mark.png"
            alt="Logo Ruang Pangan"
            className="w-9 h-9 rounded-xl object-contain bg-white border border-[#E0E0E0]/70 p-0.5"
          />
          <h1 className="font-heading font-bold text-xl text-[#263238]">Reset Kata Sandi</h1>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
            {error}
          </div>
        )}
        {message && (
          <div className="p-3 rounded-xl bg-[#E8F5E9] border border-[#4CAF50]/30 text-[#2E7D32] text-xs">
            {message}
          </div>
        )}

        {step === "request" && (
          <form onSubmit={handleRequest} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Email Terdaftar</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0E0E0] text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#2E7D32] text-white text-sm font-semibold cursor-pointer"
            >
              Kirim Token Reset
            </button>
          </form>
        )}

        {step === "reset" && (
          <form onSubmit={handleReset} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Token Reset</label>
              <input
                type="text"
                required
                value={token}
                onChange={(e) => setToken(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0E0E0] text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Kata Sandi Baru</label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0E0E0] text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#2E7D32] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <KeyRound className="w-4 h-4" />
              <span>Simpan Kata Sandi Baru</span>
            </button>
          </form>
        )}

        {step === "done" && (
          <Link
            href="/login"
            className="block w-full py-2.5 rounded-xl bg-[#2E7D32] text-white text-sm font-semibold text-center"
          >
            Lanjut ke Halaman Masuk
          </Link>
        )}

        <div className="text-center">
          <Link href="/login" className="text-xs text-[#2E7D32] font-medium hover:underline">
            Kembali ke Masuk
          </Link>
        </div>
      </div>
    </div>
  );
}
