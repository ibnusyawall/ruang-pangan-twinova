import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const { token, newPassword } = await req.json();
    if (!token || !newPassword || String(newPassword).length < 6) {
      return NextResponse.json(
        { error: "Token dan kata sandi baru (min. 6 karakter) wajib diisi." },
        { status: 400 }
      );
    }

    const user = await prisma.user.findFirst({ where: { resetToken: String(token) } });
    if (!user) {
      return NextResponse.json(
        { error: "Token reset kata sandi tidak valid atau kedaluwarsa." },
        { status: 400 }
      );
    }

    const passwordHash = await hashPassword(String(newPassword));
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash, resetToken: null },
    });

    return NextResponse.json({ message: "Kata sandi berhasil diperbarui. Silakan masuk." });
  } catch {
    return NextResponse.json({ error: "Gagal mereset kata sandi." }, { status: 500 });
  }
}
