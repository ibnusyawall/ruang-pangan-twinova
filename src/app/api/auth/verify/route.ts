import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const { token } = await req.json();
    const sessionUser = await getSessionUser();

    if (token) {
      const user = await prisma.user.findFirst({ where: { verifyToken: String(token) } });
      if (!user) {
        return NextResponse.json({ error: "Token verifikasi tidak valid." }, { status: 400 });
      }
      await prisma.user.update({
        where: { id: user.id },
        data: { isVerified: true, verifyToken: null },
      });
      return NextResponse.json({ message: "Akun berhasil diverifikasi!" });
    }

    if (sessionUser) {
      await prisma.user.update({
        where: { id: sessionUser.id },
        data: { isVerified: true, verifyToken: null },
      });
      return NextResponse.json({ message: "Akun berhasil diverifikasi!" });
    }

    return NextResponse.json({ error: "Token verifikasi diperlukan." }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Gagal memverifikasi akun." }, { status: 500 });
  }
}
