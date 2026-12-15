import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Silakan masuk untuk memberi ulasan." }, { status: 401 });
  }

  try {
    const { productId, rating, comment } = await req.json();
    if (!productId || !rating || Number(rating) < 1 || Number(rating) > 5) {
      return NextResponse.json({ error: "Rating 1-5 wajib diisi." }, { status: 400 });
    }

    const review = await prisma.review.create({
      data: {
        productId,
        userId: user.id,
        rating: Number(rating),
        comment: String(comment || "").trim() || "Produk segar dan berkualitas!",
      },
      include: { user: { select: { id: true, name: true, role: true } } },
    });

    const stats = await prisma.review.aggregate({
      where: { productId },
      _avg: { rating: true },
      _count: { id: true },
    });

    await prisma.product.update({
      where: { id: productId },
      data: {
        ratingAvg: Number((stats._avg.rating || 5).toFixed(1)),
        reviewCount: stats._count.id,
      },
    });

    return NextResponse.json({ review }, { status: 201 });
  } catch (error) {
    console.error("POST /api/reviews error:", error);
    return NextResponse.json({ error: "Gagal mengirim ulasan." }, { status: 500 });
  }
}
