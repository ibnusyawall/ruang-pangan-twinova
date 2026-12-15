import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const { email } = await req.json();
    if (!email) {
      return NextResponse.json({ error: "Email wajib diisi." }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { email: String(email).toLowerCase().trim() },
    });

    if (!user) {
      // Return generic success to avoid email enumeration
      return NextResponse.json({
        message: "Jika email terdaftar, tautan reset kata sandi telah dibuat.",
      });
    }

    const resetToken = crypto.randomBytes(16).toString("hex");
    await prisma.user.update({
      where: { id: user.id },
      data: { resetToken },
    });

    return NextResponse.json({
      message: "Token reset kata sandi berhasil dibuat.",
      // Exposed in dev/demo mode so user can test reset-password flow directly
      demoResetToken: process.env.NODE_ENV !== "production" ? resetToken : undefined,
    });
  } catch {
    return NextResponse.json({ error: "Gagal memproses permintaan." }, { status: 500 });
  }
}
