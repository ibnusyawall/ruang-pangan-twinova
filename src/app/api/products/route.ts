import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { slugify } from "@/lib/format";

const SEARCH_SYNONYMS: Record<string, string[]> = {
  sayur: ["sayuran", "pakcoy", "selada", "wortel", "tomat", "cabai", "hidroponik"],
  sayuran: ["sayur", "pakcoy", "selada", "wortel", "tomat", "cabai"],
  buah: ["buah-buahan", "apel", "jeruk"],
  sembako: ["beras", "pokok", "hasil pertanian lainnya"],
  pokok: ["beras", "hasil pertanian lainnya"],
  cabe: ["cabai"],
  pedas: ["cabai"],
  salad: ["selada", "tomat", "hidroponik"],
};

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim() || "";
    const category = searchParams.get("category")?.trim() || "";
    const city = searchParams.get("city")?.trim() || "";
    const minPrice = Number(searchParams.get("minPrice") || 0);
    const maxPrice = Number(searchParams.get("maxPrice") || 0);
    const farmerId = searchParams.get("farmerId")?.trim() || "";
    const sort = searchParams.get("sort")?.trim() || "terlaris";
    const includeUnavailable = searchParams.get("all") === "true";

    const where: Record<string, unknown> = {};
    if (!includeUnavailable) {
      where.isAvailable = true;
    }
    if (category && category !== "semua") {
      where.category = { slug: category };
    }
    if (city && city !== "semua") {
      where.farmer = { city: { contains: city } };
    }
    if (farmerId) {
      where.farmerId = farmerId;
    }
    if (minPrice > 0 || maxPrice > 0) {
      where.pricePerKg = {
        ...(minPrice > 0 ? { gte: minPrice } : {}),
        ...(maxPrice > 0 ? { lte: maxPrice } : {}),
      };
    }

    const orderBy =
      sort === "termurah"
        ? [{ pricePerKg: "asc" as const }]
        : sort === "termahal"
        ? [{ pricePerKg: "desc" as const }]
        : sort === "rating"
        ? [{ ratingAvg: "desc" as const }]
        : sort === "terbaru"
        ? [{ createdAt: "desc" as const }]
        : [{ soldKg: "desc" as const }, { createdAt: "desc" as const }];

    let products = await prisma.product.findMany({
      where,
      include: {
        category: true,
        farmer: {
          select: {
            id: true,
            userId: true,
            farmName: true,
            location: true,
            city: true,
            province: true,
            isVerifiedFarmer: true,
            ratingAvg: true,
          },
        },
        images: true,
      },
      orderBy,
    });

    // Multi-field, case-insensitive, synonym-aware Indonesian search
    if (q) {
      const normalizedQuery = q.toLowerCase().trim();
      const tokens = normalizedQuery.split(/\s+/).filter(Boolean);

      products = products.filter((p) => {
        const searchableBlob = [
          p.name,
          p.description,
          p.category?.name || "",
          p.category?.slug || "",
          p.farmer?.farmName || "",
          p.farmer?.city || "",
          p.farmer?.province || "",
          p.farmer?.location || "",
          p.isOrganic ? "organik bebas pestisida" : "",
          p.isHydroponic ? "hidroponik higienis" : "",
        ]
          .join(" ")
          .toLowerCase();

        return tokens.every((token) => {
          if (searchableBlob.includes(token)) return true;
          const expanded = SEARCH_SYNONYMS[token];
          if (expanded && expanded.some((syn) => searchableBlob.includes(syn))) {
            return true;
          }
          return false;
        });
      });

      // Rank exact/title matches first
      products.sort((a, b) => {
        const aName = a.name.toLowerCase().includes(normalizedQuery) ? 1 : 0;
        const bName = b.name.toLowerCase().includes(normalizedQuery) ? 1 : 0;
        return bName - aName;
      });
    }

    return NextResponse.json({ products, total: products.length });
  } catch (error) {
    console.error("GET /api/products error:", error);
    return NextResponse.json({ error: "Gagal memuat produk." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user || (user.role !== "PETANI" && user.role !== "ADMIN")) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const {
      name,
      categoryId,
      pricePerKg,
      wholesalePrice,
      minWholesaleKg,
      stockKg,
      description,
      harvestDate,
      isAvailable,
      isOrganic,
      isHydroponic,
      imageUrl,
    } = body;

    if (!name || !categoryId || !pricePerKg || stockKg === undefined) {
      return NextResponse.json(
        { error: "Nama produk, kategori, harga per kg, dan stok wajib diisi." },
        { status: 400 }
      );
    }

    let farmerId = user.farmerProfile?.id;
    if (!farmerId && user.role === "ADMIN" && body.farmerId) {
      farmerId = body.farmerId;
    }
    if (!farmerId) {
      return NextResponse.json(
        { error: "Profil petani tidak ditemukan." },
        { status: 400 }
      );
    }

    const uniqueSlug = `${slugify(name)}-${Date.now().toString().slice(-5)}`;
    const product = await prisma.product.create({
      data: {
        farmerId,
        categoryId,
        name: String(name).trim(),
        slug: uniqueSlug,
        description: String(description || "Hasil panen segar langsung dari petani lokal."),
        pricePerKg: Math.max(500, Number(pricePerKg)),
        wholesalePrice: wholesalePrice ? Math.max(500, Number(wholesalePrice)) : null,
        minWholesaleKg: minWholesaleKg ? Math.max(5, Number(minWholesaleKg)) : 20,
        stockKg: Math.max(0, Number(stockKg)),
        harvestDate: harvestDate ? new Date(harvestDate) : new Date(),
        isAvailable: isAvailable !== undefined ? Boolean(isAvailable) : true,
        isOrganic: Boolean(isOrganic),
        isHydroponic: Boolean(isHydroponic),
        images: {
          create: [
            {
              url: imageUrl?.trim() || "/images/fresh-harvest-crate.jpg",
              isPrimary: true,
            },
          ],
        },
      },
      include: { category: true, images: true, farmer: true },
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    console.error("POST /api/products error:", error);
    return NextResponse.json({ error: "Gagal menambahkan produk." }, { status: 500 });
  }
}
