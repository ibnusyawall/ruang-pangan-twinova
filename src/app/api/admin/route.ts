import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Khusus Administrator." }, { status: 403 });
  }

  const [
    totalUsers,
    totalFarmers,
    totalBuyers,
    totalCouriers,
    totalProducts,
    totalOrders,
    revenueAgg,
    users,
    farmers,
    couriers,
    settings,
    auditLogs,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { role: "PETANI" } }),
    prisma.user.count({ where: { role: { in: ["KONSUMEN", "PEMBELI_BISNIS"] } } }),
    prisma.user.count({ where: { role: "KURIR" } }),
    prisma.product.count(),
    prisma.order.count(),
    prisma.order.aggregate({ _sum: { totalAmount: true, platformFee: true } }),
    prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isVerified: true,
        city: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.farmerProfile.findMany({
      include: { user: { select: { id: true, name: true, email: true, phone: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.courierProfile.findMany({
      include: { user: { select: { id: true, name: true, email: true, phone: true } } },
    }),
    prisma.platformSetting.findUnique({ where: { id: "default" } }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 20,
      include: { user: { select: { name: true, role: true } } },
    }),
  ]);

  const integrations = {
    midtrans: Boolean(process.env.MIDTRANS_SERVER_KEY),
    xendit: Boolean(process.env.XENDIT_SECRET_KEY),
    googleMaps: Boolean(process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY),
  };

  return NextResponse.json({
    stats: {
      totalUsers,
      totalFarmers,
      totalBuyers,
      totalCouriers,
      totalProducts,
      totalOrders,
      totalRevenue: revenueAgg._sum.totalAmount || 0,
      totalCommission: revenueAgg._sum.platformFee || 0,
    },
    users,
    farmers,
    couriers,
    settings,
    auditLogs,
    integrations,
  });
}

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Khusus Administrator." }, { status: 403 });
  }

  const body = await req.json();

  if (body.action === "VERIFY_FARMER" && body.farmerProfileId) {
    const updated = await prisma.farmerProfile.update({
      where: { id: body.farmerProfileId },
      data: { isVerifiedFarmer: Boolean(body.isVerifiedFarmer) },
    });
    return NextResponse.json({ farmer: updated });
  }

  if (body.action === "VERIFY_USER" && body.userId) {
    const updated = await prisma.user.update({
      where: { id: body.userId },
      data: { isVerified: Boolean(body.isVerified) },
    });
    return NextResponse.json({ user: updated });
  }

  if (body.action === "UPDATE_SETTINGS") {
    const updated = await prisma.platformSetting.upsert({
      where: { id: "default" },
      update: {
        commissionPercent: Number(body.commissionPercent ?? 5),
        baseShippingFee: Number(body.baseShippingFee ?? 12000),
        heroHeadline: body.heroHeadline || "Panen Lebih Bernilai, Pangan Lebih Mudah Didapat.",
      },
      create: {
        id: "default",
        commissionPercent: Number(body.commissionPercent ?? 5),
        baseShippingFee: Number(body.baseShippingFee ?? 12000),
      },
    });
    return NextResponse.json({ settings: updated });
  }

  return NextResponse.json({ error: "Aksi tidak dikenal." }, { status: 400 });
}
