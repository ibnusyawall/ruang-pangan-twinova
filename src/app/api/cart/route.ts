import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

async function getOrCreateCart(userId: string) {
  let cart = await prisma.cart.findUnique({ where: { userId } });
  if (!cart) {
    cart = await prisma.cart.create({ data: { userId } });
  }
  return cart;
}

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ items: [] });
  }

  const cart = await prisma.cart.findUnique({
    where: { userId: user.id },
    include: {
      items: {
        include: {
          product: {
            include: {
              farmer: { select: { id: true, farmName: true, city: true } },
              images: true,
            },
          },
        },
      },
    },
  });

  return NextResponse.json({ items: cart?.items || [] });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Silakan masuk terlebih dahulu." }, { status: 401 });
  }

  try {
    const { productId, quantity = 1 } = await req.json();
    if (!productId || Number(quantity) < 1) {
      return NextResponse.json({ error: "Data produk tidak valid." }, { status: 400 });
    }

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product || !product.isAvailable || product.stockKg < Number(quantity)) {
      return NextResponse.json({ error: "Stok produk tidak mencukupi." }, { status: 400 });
    }

    const cart = await getOrCreateCart(user.id);
    const existing = await prisma.cartItem.findUnique({
      where: { cartId_productId: { cartId: cart.id, productId } },
    });

    if (existing) {
      const nextQty = Math.min(product.stockKg, existing.quantity + Number(quantity));
      await prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: nextQty },
      });
    } else {
      await prisma.cartItem.create({
        data: {
          cartId: cart.id,
          productId,
          quantity: Number(quantity),
        },
      });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("POST /api/cart error:", error);
    return NextResponse.json({ error: "Gagal memperbarui keranjang." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Tidak terautentikasi." }, { status: 401 });
  }

  const { itemId, quantity } = await req.json();
  if (!itemId) {
    return NextResponse.json({ error: "Item ID wajib." }, { status: 400 });
  }

  if (Number(quantity) <= 0) {
    await prisma.cartItem.deleteMany({
      where: { id: itemId, cart: { userId: user.id } },
    });
  } else {
    await prisma.cartItem.updateMany({
      where: { id: itemId, cart: { userId: user.id } },
      data: { quantity: Number(quantity) },
    });
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Tidak terautentikasi." }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const itemId = searchParams.get("itemId");

  if (itemId) {
    await prisma.cartItem.deleteMany({
      where: { id: itemId, cart: { userId: user.id } },
    });
  } else {
    await prisma.cartItem.deleteMany({
      where: { cart: { userId: user.id } },
    });
  }

  return NextResponse.json({ ok: true });
}
