import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Tidak terautentikasi." }, { status: 401 });
  }

  if (user.role === "PETANI" && user.farmerProfile) {
    const rfqs = await prisma.rfqRequest.findMany({
      where: { farmerId: user.farmerProfile.id },
      include: {
        buyer: { select: { id: true, name: true, buyerProfile: true } },
        product: { select: { id: true, name: true, pricePerKg: true, wholesalePrice: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ rfqs });
  }

  const rfqs = await prisma.rfqRequest.findMany({
    where: { buyerId: user.id },
    include: {
      farmer: { select: { id: true, farmName: true, city: true } },
      product: { select: { id: true, name: true, pricePerKg: true, wholesalePrice: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ rfqs });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user || (user.role !== "PEMBELI_BISNIS" && user.role !== "KONSUMEN")) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const { productId, requestedQtyKg, targetPricePerKg, notes } = await req.json();
  if (!productId || !requestedQtyKg || !targetPricePerKg) {
    return NextResponse.json({ error: "Lengkapi detail penawaran harga." }, { status: 400 });
  }

  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: { farmer: true },
  });
  if (!product) {
    return NextResponse.json({ error: "Produk tidak ditemukan." }, { status: 404 });
  }

  const rfq = await prisma.rfqRequest.create({
    data: {
      buyerId: user.id,
      farmerId: product.farmerId,
      productId: product.id,
      requestedQtyKg: Number(requestedQtyKg),
      targetPricePerKg: Number(targetPricePerKg),
      notes: notes || "",
    },
  });

  await prisma.notification.create({
    data: {
      userId: product.farmer.userId,
      title: "Permintaan Penawaran Harga (RFQ)",
      message: `${user.name} meminta penawaran ${requestedQtyKg} kg ${product.name} di harga Rp${Number(targetPricePerKg).toLocaleString("id-ID")}/kg.`,
      type: "ORDER",
    },
  });

  return NextResponse.json({ rfq }, { status: 201 });
}

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "PETANI") {
    return NextResponse.json({ error: "Khusus Petani." }, { status: 403 });
  }

  const { id, status } = await req.json();
  if (!id || !["DISETUJUI", "NEGO", "DITOLAK"].includes(status)) {
    return NextResponse.json({ error: "Status tidak valid." }, { status: 400 });
  }

  const rfq = await prisma.rfqRequest.update({
    where: { id },
    data: { status },
  });

  return NextResponse.json({ rfq });
}
