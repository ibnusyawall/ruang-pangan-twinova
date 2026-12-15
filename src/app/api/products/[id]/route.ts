import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        farmer: {
          include: {
            user: { select: { id: true, name: true, city: true, phone: true } },
          },
        },
        images: true,
        reviews: {
          include: {
            user: { select: { id: true, name: true, role: true } },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!product) {
      return NextResponse.json({ error: "Produk tidak ditemukan." }, { status: 404 });
    }

    // Increment searchHits asynchronously for demand prediction analytics
    await prisma.product.update({
      where: { id },
      data: { searchHits: { increment: 1 } },
    });

    return NextResponse.json({ product });
  } catch (error) {
    console.error("GET /api/products/[id] error:", error);
    return NextResponse.json({ error: "Gagal memuat detail produk." }, { status: 500 });
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user || (user.role !== "PETANI" && user.role !== "ADMIN")) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  try {
    const { id } = await context.params;
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Produk tidak ditemukan." }, { status: 404 });
    }

    if (user.role === "PETANI" && existing.farmerId !== user.farmerProfile?.id) {
      return NextResponse.json({ error: "Anda tidak memiliki izin mengubah produk ini." }, { status: 403 });
    }

    const body = await req.json();
    const updated = await prisma.product.update({
      where: { id },
      data: {
        name: body.name !== undefined ? String(body.name).trim() : existing.name,
        categoryId: body.categoryId || existing.categoryId,
        pricePerKg: body.pricePerKg !== undefined ? Number(body.pricePerKg) : existing.pricePerKg,
        wholesalePrice:
          body.wholesalePrice !== undefined
            ? body.wholesalePrice
              ? Number(body.wholesalePrice)
              : null
            : existing.wholesalePrice,
        stockKg: body.stockKg !== undefined ? Math.max(0, Number(body.stockKg)) : existing.stockKg,
        description: body.description !== undefined ? String(body.description) : existing.description,
        isAvailable: body.isAvailable !== undefined ? Boolean(body.isAvailable) : existing.isAvailable,
        harvestDate: body.harvestDate ? new Date(body.harvestDate) : existing.harvestDate,
      },
      include: { category: true, images: true },
    });

    if (body.imageUrl) {
      await prisma.productImage.updateMany({
        where: { productId: id, isPrimary: true },
        data: { url: String(body.imageUrl) },
      });
    }

    return NextResponse.json({ product: updated });
  } catch (error) {
    console.error("PATCH /api/products/[id] error:", error);
    return NextResponse.json({ error: "Gagal memperbarui produk." }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user || (user.role !== "PETANI" && user.role !== "ADMIN")) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  try {
    const { id } = await context.params;
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Produk tidak ditemukan." }, { status: 404 });
    }

    if (user.role === "PETANI" && existing.farmerId !== user.farmerProfile?.id) {
      return NextResponse.json({ error: "Anda tidak memiliki izin menghapus produk ini." }, { status: 403 });
    }

    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/products/[id] error:", error);
    return NextResponse.json({ error: "Gagal menghapus produk (mungkin terkait pesanan)." }, { status: 400 });
  }
}
