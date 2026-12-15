import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const prices = await prisma.marketPrice.findMany({
    orderBy: { updatedAt: "desc" },
  });
  return NextResponse.json({ prices });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Khusus Admin." }, { status: 403 });
  }

  const { commodityName, category, region, farmerPrice, marketPrice, trend, changePercent } =
    await req.json();

  const created = await prisma.marketPrice.create({
    data: {
      commodityName,
      category,
      region,
      farmerPrice: Number(farmerPrice),
      marketPrice: Number(marketPrice),
      trend: trend || "STABIL",
      changePercent: Number(changePercent || 0),
    },
  });

  return NextResponse.json({ price: created }, { status: 201 });
}
