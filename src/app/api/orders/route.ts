import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Tidak terautentikasi." }, { status: 401 });
  }

  try {
    if (user.role === "ADMIN") {
      const orders = await prisma.order.findMany({
        include: {
          buyer: { select: { id: true, name: true, email: true, role: true } },
          items: { include: { farmer: { select: { farmName: true, city: true } } } },
          payment: true,
          delivery: { include: { courier: { select: { id: true, name: true, phone: true } } } },
        },
        orderBy: { createdAt: "desc" },
      });
      return NextResponse.json({ orders });
    }

    if (user.role === "PETANI" && user.farmerProfile) {
      const orders = await prisma.order.findMany({
        where: {
          items: { some: { farmerId: user.farmerProfile.id } },
        },
        include: {
          buyer: { select: { id: true, name: true, phone: true, city: true } },
          items: {
            where: { farmerId: user.farmerProfile.id },
          },
          payment: true,
          delivery: { include: { courier: { select: { id: true, name: true, phone: true } } } },
        },
        orderBy: { createdAt: "desc" },
      });
      return NextResponse.json({ orders });
    }

    if (user.role === "KURIR") {
      const deliveries = await prisma.delivery.findMany({
        where: {
          OR: [{ courierId: user.id }, { status: "MENUNGGU_KURIR" }],
        },
        include: {
          order: {
            include: {
              buyer: { select: { id: true, name: true, phone: true } },
              items: { include: { farmer: { select: { farmName: true, location: true } } } },
              payment: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      });
      return NextResponse.json({ deliveries });
    }

    // KONSUMEN or PEMBELI_BISNIS
    const orders = await prisma.order.findMany({
      where: { buyerId: user.id },
      include: {
        items: {
          include: {
            farmer: { select: { id: true, farmName: true, city: true, userId: true } },
          },
        },
        payment: true,
        delivery: { include: { courier: { select: { id: true, name: true, phone: true } } } },
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ orders });
  } catch (error) {
    console.error("GET /api/orders error:", error);
    return NextResponse.json({ error: "Gagal memuat pesanan." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Silakan masuk untuk melakukan pemesanan." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const {
      shippingAddress,
      shippingCity,
      paymentMethod = "QRIS",
      notes,
      directItems, // optional for direct wholesale checkout: [{ productId, quantityKg }]
      isRoutine = false,
    } = body;

    if (!shippingAddress || !shippingCity) {
      return NextResponse.json(
        { error: "Alamat dan kota pengiriman wajib diisi." },
        { status: 400 }
      );
    }

    const settings = (await prisma.platformSetting.findUnique({ where: { id: "default" } })) ?? {
      commissionPercent: 5.0,
      baseShippingFee: 12000,
    };

    let itemsToOrder: { productId: string; quantityKg: number }[] = [];

    if (Array.isArray(directItems) && directItems.length > 0) {
      itemsToOrder = directItems.map((i: { productId: string; quantityKg: number }) => ({
        productId: i.productId,
        quantityKg: Math.max(1, Number(i.quantityKg)),
      }));
    } else {
      const cart = await prisma.cart.findUnique({
        where: { userId: user.id },
        include: { items: true },
      });
      if (!cart || cart.items.length === 0) {
        return NextResponse.json({ error: "Keranjang belanja kosong." }, { status: 400 });
      }
      itemsToOrder = cart.items.map((ci) => ({
        productId: ci.productId,
        quantityKg: ci.quantity,
      }));
    }

    // Validate products & stock
    const products = await prisma.product.findMany({
      where: { id: { in: itemsToOrder.map((i) => i.productId) } },
      include: { farmer: true },
    });

    const productMap = new Map(products.map((p) => [p.id, p]));
    let subtotal = 0;
    let totalPlatformFee = 0;
    const orderItemsData: {
      productId: string;
      farmerId: string;
      productName: string;
      quantityKg: number;
      pricePerKg: number;
      totalPrice: number;
      farmerNet: number;
      farmerUserId: string;
    }[] = [];

    for (const reqItem of itemsToOrder) {
      const prod = productMap.get(reqItem.productId);
      if (!prod || !prod.isAvailable) {
        return NextResponse.json({ error: "Salah satu produk tidak tersedia." }, { status: 400 });
      }
      if (prod.stockKg < reqItem.quantityKg) {
        return NextResponse.json(
          { error: `Stok ${prod.name} tersisa ${prod.stockKg} ${prod.unit}.` },
          { status: 400 }
        );
      }

      const useWholesale =
        (user.role === "PEMBELI_BISNIS" || reqItem.quantityKg >= prod.minWholesaleKg) &&
        prod.wholesalePrice;
      const unitPrice = useWholesale && prod.wholesalePrice ? prod.wholesalePrice : prod.pricePerKg;
      const lineTotal = unitPrice * reqItem.quantityKg;
      const fee = Math.round((lineTotal * settings.commissionPercent) / 100);
      const net = lineTotal - fee;

      subtotal += lineTotal;
      totalPlatformFee += fee;

      orderItemsData.push({
        productId: prod.id,
        farmerId: prod.farmerId,
        productName: prod.name,
        quantityKg: reqItem.quantityKg,
        pricePerKg: unitPrice,
        totalPrice: lineTotal,
        farmerNet: net,
        farmerUserId: prod.farmer.userId,
      });
    }

    const shippingFee = settings.baseShippingFee;
    const totalAmount = subtotal + shippingFee;
    const orderNumber = `RP-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${Math.floor(
      1000 + Math.random() * 9000
    )}`;

    // Check external gateway credentials
    const hasMidtrans = Boolean(process.env.MIDTRANS_SERVER_KEY);
    const hasXendit = Boolean(process.env.XENDIT_SECRET_KEY);
    const gatewayConfigured =
      (paymentMethod === "XENDIT_SANDBOX" && hasXendit) ||
      (paymentMethod !== "XENDIT_SANDBOX" && hasMidtrans);

    const gatewayProvider =
      paymentMethod === "XENDIT_SANDBOX" ? "XENDIT_SANDBOX" : "MIDTRANS_SANDBOX";
    const gatewayStatus = gatewayConfigured ? "PENDING" : "UNCONFIGURED_SANDBOX";

    const pickupAddress = products[0]?.farmer?.location || "Kebun Mitra Ruang Pangan";

    const order = await prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          orderNumber,
          buyerId: user.id,
          status: "MENUNGGU_PEMBAYARAN",
          orderType: user.role === "PEMBELI_BISNIS" ? "GROSIR" : "RETAIL",
          subtotal,
          shippingFee,
          platformFee: totalPlatformFee,
          totalAmount,
          shippingAddress: String(shippingAddress).trim(),
          shippingCity: String(shippingCity).trim(),
          notes: notes ? String(notes).trim() : null,
          isRoutine: Boolean(isRoutine),
          items: {
            create: orderItemsData.map((oi) => ({
              productId: oi.productId,
              farmerId: oi.farmerId,
              productName: oi.productName,
              quantityKg: oi.quantityKg,
              pricePerKg: oi.pricePerKg,
              totalPrice: oi.totalPrice,
              farmerNet: oi.farmerNet,
            })),
          },
          payment: {
            create: {
              method: paymentMethod,
              gatewayProvider,
              gatewayStatus,
              amount: totalAmount,
              externalRef: gatewayConfigured ? `GW-${orderNumber}` : null,
            },
          },
          delivery: {
            create: {
              status: "MENUNGGU_KURIR",
              pickupAddress,
              dropoffAddress: `${shippingAddress}, ${shippingCity}`,
              courierFee: shippingFee,
            },
          },
        },
        include: {
          items: true,
          payment: true,
          delivery: true,
        },
      });

      // Decrement stock & increment soldKg
      for (const oi of orderItemsData) {
        await tx.product.update({
          where: { id: oi.productId },
          data: {
            stockKg: { decrement: oi.quantityKg },
            soldKg: { increment: oi.quantityKg },
          },
        });
      }

      // Clear cart if ordered from cart
      if (!directItems) {
        await tx.cartItem.deleteMany({ where: { cart: { userId: user.id } } });
      }

      // Notifications
      const farmerUserIds = Array.from(new Set(orderItemsData.map((o) => o.farmerUserId)));
      for (const fUserId of farmerUserIds) {
        await tx.notification.create({
          data: {
            userId: fUserId,
            title: "Pesanan Baru Masuk",
            message: `Pesanan ${orderNumber} senilai ${totalAmount.toLocaleString("id-ID")} menunggu proses Anda.`,
            type: "ORDER",
            link: "/dashboard/petani",
          },
        });
      }

      await tx.notification.create({
        data: {
          userId: user.id,
          title: "Pesanan Dibuat",
          message: gatewayConfigured
            ? `Pesanan ${orderNumber} menunggu pembayaran di gateway.`
            : `Pesanan ${orderNumber} dibuat. Gateway pembayaran masih dalam mode sandbox (kredensial belum terhubung).`,
          type: "PAYMENT",
        },
      });

      await tx.auditLog.create({
        data: {
          userId: user.id,
          action: "CREATE_ORDER",
          entity: "Order",
          entityId: created.id,
          details: `Order ${orderNumber} total Rp${totalAmount}, gatewayStatus=${gatewayStatus}`,
        },
      });

      return created;
    });

    return NextResponse.json(
      {
        order,
        gatewayConfigured,
        message: gatewayConfigured
          ? "Pesanan berhasil dibuat. Silakan selesaikan pembayaran."
          : "Pesanan tercatat. Gateway pembayaran eksternal belum terhubung (Mode Sandbox).",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/orders error:", error);
    return NextResponse.json({ error: "Gagal memproses pesanan." }, { status: 500 });
  }
}
