import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, signSessionToken, SESSION_COOKIE_NAME } from "@/lib/auth";
import crypto from "crypto";

const ALLOWED_ROLES = ["PETANI", "KONSUMEN", "PEMBELI_BISNIS", "KURIR"] as const;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      name,
      email,
      phone,
      password,
      role,
      city,
      province,
      address,
      farmName,
      farmSizeHa,
      bio,
      bankName,
      bankAccount,
      businessName,
      businessType,
      vehicleType,
      plateNumber,
      serviceArea,
    } = body;

    if (!name || !email || !password || !role) {
      return NextResponse.json(
        { error: "Nama, email, kata sandi, dan jenis akun wajib diisi." },
        { status: 400 }
      );
    }

    if (!ALLOWED_ROLES.includes(role)) {
      return NextResponse.json({ error: "Jenis akun tidak valid." }, { status: 400 });
    }

    if (String(password).length < 6) {
      return NextResponse.json(
        { error: "Kata sandi minimal 6 karakter." },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({ where: { email: String(email).toLowerCase() } });
    if (existing) {
      return NextResponse.json({ error: "Email sudah terdaftar." }, { status: 409 });
    }

    const passwordHash = await hashPassword(password);
    const verifyToken = crypto.randomBytes(16).toString("hex");

    const user = await prisma.user.create({
      data: {
        name: String(name).trim(),
        email: String(email).toLowerCase().trim(),
        phone: phone ? String(phone).trim() : null,
        passwordHash,
        role,
        verifyToken,
        isVerified: false,
        city: city || "Bandung",
        province: province || "Jawa Barat",
        address: address || "",
      },
    });

    if (role === "PETANI") {
      await prisma.farmerProfile.create({
        data: {
          userId: user.id,
          farmName: farmName || `Kebun ${user.name}`,
          location: `${city || "Bandung"}, ${province || "Jawa Barat"}`,
          city: city || "Bandung",
          province: province || "Jawa Barat",
          farmSizeHa: farmSizeHa ? Number(farmSizeHa) : null,
          bio: bio ? String(bio).trim() : null,
          bankName: bankName ? String(bankName).trim() : null,
          bankAccount: bankAccount ? String(bankAccount).trim() : null,
          isVerifiedFarmer: false,
        },
      });
    } else if (role === "KONSUMEN" || role === "PEMBELI_BISNIS") {
      await prisma.buyerProfile.create({
        data: {
          userId: user.id,
          businessName: role === "PEMBELI_BISNIS" ? businessName || user.name : null,
          businessType: role === "PEMBELI_BISNIS" ? businessType || "UMKM" : "INDIVIDU",
          defaultAddress: address || "",
          city: city || "Jakarta",
          province: province || "DKI Jakarta",
        },
      });
    } else if (role === "KURIR") {
      await prisma.courierProfile.create({
        data: {
          userId: user.id,
          vehicleType: vehicleType || "Motor Box Pangan",
          plateNumber: plateNumber || "D 0000 GP",
          serviceArea: serviceArea || city || "Bandung Raya",
          isAvailable: true,
        },
      });
    }

    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: "REGISTER",
        entity: "User",
        entityId: user.id,
        details: `Registrasi akun baru dengan role ${role}`,
      },
    });

    const token = await signSessionToken({
      userId: user.id,
      role: user.role,
      email: user.email,
    });

    const res = NextResponse.json(
      {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          isVerified: user.isVerified,
        },
        verifyToken,
      },
      { status: 201 }
    );

    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return res;
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan saat mendaftar." }, { status: 500 });
  }
}
