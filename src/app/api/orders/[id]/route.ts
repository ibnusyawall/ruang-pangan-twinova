import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Tidak terautentikasi." }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = await req.json();
    const { action, itemId, deliveryStatus } = body;

    const order = await prisma.order.findUnique({
      where: { id },
      include: { items: true, delivery: true, payment: true },
    });

    if (!order) {
      return NextResponse.json({ error: "Pesanan tidak ditemukan." }, { status: 404 });
    }

    // Farmer updates item status
    if (user.role === "PETANI" && itemId && action) {
      const validActions = ["DITERIMA", "DITOLAK", "DISIAPKAN", "DISERAHKAN"];
      if (!validActions.includes(action)) {
        return NextResponse.json({ error: "Aksi tidak valid." }, { status: 400 });
      }

      await prisma.orderItem.update({
        where: { id: itemId },
        data: { status: action },
      });

      let nextOrderStatus = order.status;
      if (action === "DITERIMA") nextOrderStatus = "DIPROSES";
      if (action === "DISIAPKAN") nextOrderStatus = "DISIAPKAN";
      if (action === "DISERAHKAN") nextOrderStatus = "DIKIRIM";
      if (action === "DITOLAK") nextOrderStatus = "DIBATALKAN";

      await prisma.order.update({
        where: { id },
        data: { status: nextOrderStatus },
      });

      await prisma.notification.create({
        data: {
          userId: order.buyerId,
          title: `Status Pesanan ${order.orderNumber}`,
          message: `Petani memperbarui status pesanan Anda menjadi ${nextOrderStatus}.`,
          type: "ORDER",
        },
      });

      return NextResponse.json({ ok: true, status: nextOrderStatus });
    }

    // Courier claims or updates delivery
    if (user.role === "KURIR" && deliveryStatus) {
      const validStatuses = [
        "KURIR_DITUGASKAN",
        "PRODUK_DIAMBIL",
        "DALAM_PERJALANAN",
        "PESANAN_SELESAI",
      ];
      if (!validStatuses.includes(deliveryStatus)) {
        return NextResponse.json({ error: "Status pengiriman tidak valid." }, { status: 400 });
      }

      const updateData: Record<string, unknown> = {
        status: deliveryStatus,
        courierId: user.id,
      };
      if (deliveryStatus === "PRODUK_DIAMBIL") updateData.pickedUpAt = new Date();
      if (deliveryStatus === "PESANAN_SELESAI") updateData.deliveredAt = new Date();

      await prisma.delivery.update({
        where: { orderId: id },
        data: updateData,
      });

      const orderStatus =
        deliveryStatus === "PESANAN_SELESAI" ? "SELESAI" : "DIKIRIM";
      await prisma.order.update({
        where: { id },
        data: { status: orderStatus },
      });

      if (deliveryStatus === "PESANAN_SELESAI" && order.delivery) {
        await prisma.courierProfile.updateMany({
          where: { userId: user.id },
          data: { totalEarnings: { increment: order.delivery.courierFee } },
        });
      }

      await prisma.notification.create({
        data: {
          userId: order.buyerId,
          title: `Update Pengiriman ${order.orderNumber}`,
          message: `Status pengiriman: ${deliveryStatus.replace(/_/g, " ")}.`,
          type: "DELIVERY",
        },
      });

      return NextResponse.json({ ok: true });
    }

    // Buyer confirms completion
    if (
      (user.role === "KONSUMEN" || user.role === "PEMBELI_BISNIS") &&
      order.buyerId === user.id &&
      action === "KONFIRMASI_SELESAI"
    ) {
      await prisma.order.update({
        where: { id },
        data: { status: "SELESAI" },
      });
      if (order.delivery) {
        await prisma.delivery.update({
          where: { orderId: id },
          data: { status: "PESANAN_SELESAI", deliveredAt: new Date() },
        });
      }
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "Permintaan tidak diizinkan." }, { status: 403 });
  } catch (error) {
    console.error("PATCH /api/orders/[id] error:", error);
    return NextResponse.json({ error: "Gagal memperbarui pesanan." }, { status: 500 });
  }
}
