import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const sessionUser = await getSessionUser();
    const body = await req.json();
    const { name, email, phone, category, subject, message } = body;

    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        { error: "Nama, email, subjek, dan isi pesan wajib diisi." },
        { status: 400 }
      );
    }

    if (String(message).trim().length < 10) {
      return NextResponse.json(
        { error: "Pesan terlalu singkat (minimal 10 karakter)." },
        { status: 400 }
      );
    }

    const cleanName = String(name).trim();
    const cleanEmail = String(email).trim().toLowerCase();
    const cleanPhone = phone ? String(phone).trim() : "-";
    const cleanCategory = String(category || "Pertanyaan Umum").trim();
    const cleanSubject = String(subject).trim();
    const cleanMessage = String(message).trim();

    // Persist inquiry in AuditLog so Admin can review it in Transaksi & Audit
    const log = await prisma.auditLog.create({
      data: {
        userId: sessionUser?.id || null,
        action: "CONTACT_INQUIRY",
        entity: "ContactForm",
        details: `[${cleanCategory}] ${cleanName} (${cleanEmail} / ${cleanPhone}) — ${cleanSubject}: ${cleanMessage.slice(
          0,
          180
        )}`,
      },
    });

    // Notify all Admin accounts
    const admins = await prisma.user.findMany({
      where: { role: "ADMIN" },
      select: { id: true },
    });

    if (admins.length > 0) {
      await prisma.notification.createMany({
        data: admins.map((admin) => ({
          userId: admin.id,
          title: `Pesan Kontak Baru: ${cleanCategory}`,
          message: `Dari ${cleanName} (${cleanEmail}): "${cleanSubject}"`,
          type: "SYSTEM",
          link: "/dashboard/admin",
        })),
      });
    }

    return NextResponse.json(
      {
        ok: true,
        ticketId: `RP-MSG-${log.id.slice(-6).toUpperCase()}`,
        message: "Pesan Anda telah diterima oleh tim Ruang Pangan.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/contact error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat mengirim pesan. Silakan coba lagi." },
      { status: 500 }
    );
  }
}
