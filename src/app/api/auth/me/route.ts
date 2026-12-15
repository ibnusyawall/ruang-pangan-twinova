import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 401 });
  }
  return NextResponse.json({ user });
}

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Tidak terautentikasi." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        name: body.name ? String(body.name).trim() : user.name,
        phone: body.phone !== undefined ? String(body.phone).trim() : user.phone,
        address: body.address !== undefined ? String(body.address).trim() : user.address,
        city: body.city !== undefined ? String(body.city).trim() : user.city,
        province: body.province !== undefined ? String(body.province).trim() : user.province,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        isVerified: true,
        address: true,
        city: true,
        province: true,
      },
    });

    if (user.role === "PETANI" && body.farmName) {
      await prisma.farmerProfile.updateMany({
        where: { userId: user.id },
        data: {
          farmName: String(body.farmName),
          bio: body.bio !== undefined ? String(body.bio) : undefined,
          bankName: body.bankName !== undefined ? String(body.bankName) : undefined,
          bankAccount: body.bankAccount !== undefined ? String(body.bankAccount) : undefined,
        },
      });
    }

    if (user.role === "KURIR" && body.isAvailable !== undefined) {
      await prisma.courierProfile.updateMany({
        where: { userId: user.id },
        data: {
          isAvailable: Boolean(body.isAvailable),
          vehicleType: body.vehicleType ? String(body.vehicleType) : undefined,
          plateNumber: body.plateNumber ? String(body.plateNumber) : undefined,
        },
      });
    }

    return NextResponse.json({ user: updated });
  } catch (error) {
    console.error("Update profile error:", error);
    return NextResponse.json({ error: "Gagal memperbarui profil." }, { status: 500 });
  }
}
