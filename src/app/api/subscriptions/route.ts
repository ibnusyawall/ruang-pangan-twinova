import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ subscriptions: [] });
  }
  const subscriptions = await prisma.subscription.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ subscriptions });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Silakan masuk terlebih dahulu." }, { status: 401 });
  }

  const {
    packageName = "Paket Sayur Dapur",
    priceWeekly = 50000,
    deliveryDay = "Senin Pagi",
    address,
  } = await req.json();

  if (!address) {
    return NextResponse.json({ error: "Alamat pengiriman wajib diisi." }, { status: 400 });
  }

  const subscription = await prisma.subscription.create({
    data: {
      userId: user.id,
      packageName,
      priceWeekly: Number(priceWeekly),
      deliveryDay,
      address: String(address).trim(),
      status: "AKTIF",
      nextDelivery: new Date(Date.now() + 86400000 * 3),
    },
  });

  return NextResponse.json({ subscription }, { status: 201 });
}

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Tidak terautentikasi." }, { status: 401 });
  }

  const { id, status } = await req.json();
  if (!id || !["AKTIF", "DIJEDA", "DIBATALKAN"].includes(status)) {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });
  }

  await prisma.subscription.updateMany({
    where: { id, userId: user.id },
    data: { status },
  });

  return NextResponse.json({ ok: true });
}
