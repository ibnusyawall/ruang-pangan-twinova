import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { slugify } from "@/lib/format";

export async function GET() {
  const categories = await prisma.category.findMany({
    include: { _count: { select: { products: true } } },
    orderBy: { name: "asc" },
  });
  return NextResponse.json({ categories });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Khusus Admin." }, { status: 403 });
  }
  const { name, description, iconName } = await req.json();
  if (!name) {
    return NextResponse.json({ error: "Nama kategori wajib diisi." }, { status: 400 });
  }
  const category = await prisma.category.create({
    data: {
      name: String(name).trim(),
      slug: slugify(name),
      description: description || "",
      iconName: iconName || "Leaf",
    },
  });
  return NextResponse.json({ category }, { status: 201 });
}
