import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Silakan masuk untuk memberi penilaian." }, { status: 401 });
  }

  try {
    const { productId, rating, comment } = await req.json();
    if (!productId || !rating || Number(rating) < 1 || Number(rating) > 5) {
      return NextResponse.json({ error: "Pilih penilaian 1 hingga 5 bintang." }, { status: 400 });
    }

    const review = await prisma.review.create({
      data: {
        productId,
        userId: user.id,
        rating: Math.round(Number(rating)),
        comment: String(comment || "").trim(),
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
    return NextResponse.json({ error: "Gagal mengirim penilaian." }, { status: 500 });
  }
}
