import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Ruang Pangan database...");

  const passwordHash = await bcrypt.hash("Password123!", 10);

  // Platform settings
  await prisma.platformSetting.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      commissionPercent: 5.0,
      baseShippingFee: 12000,
      heroHeadline: "Panen Lebih Bernilai, Pangan Lebih Mudah Didapat.",
      maintenanceMode: false,
    },
  });

  // Categories
  const categoryData = [
    {
      name: "Sayuran",
      slug: "sayuran",
      description: "Sayuran daun dan umbi segar dipetik pagi hari",
      iconName: "Carrot",
    },
    {
      name: "Buah-buahan",
      slug: "buah-buahan",
      description: "Buah tropis dan dataran tinggi matang pohon",
      iconName: "Apple",
    },
    {
      name: "Organik",
      slug: "organik",
      description: "Hasil tani bebas pestisida sintetis bersertifikat",
      iconName: "Leaf",
    },
    {
      name: "Hidroponik",
      slug: "hidroponik",
      description: "Sayuran hidroponik higienis dengan nutrisi terukur",
      iconName: "Droplets",
    },
    {
      name: "Hasil Pertanian Lainnya",
      slug: "hasil-pertanian-lainnya",
      description: "Beras lokal, rempah, umbi, dan komoditas unggulan",
      iconName: "Wheat",
    },
  ];

  const categories: Record<string, string> = {};
  for (const cat of categoryData) {
    const created = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, description: cat.description, iconName: cat.iconName },
      create: cat,
    });
    categories[cat.slug] = created.id;
  }

  // Users
  const admin = await prisma.user.upsert({
    where: { email: "admin@ruangpangan.id" },
    update: {},
    create: {
      name: "Dewi Lestari (Admin)",
      email: "admin@ruangpangan.id",
      phone: "08110000001",
      passwordHash,
      role: "ADMIN",
      isVerified: true,
      city: "Jakarta Selatan",
      province: "DKI Jakarta",
      address: "Jl. Kemang Raya No. 45, Jakarta Selatan",
    },
  });

  const farmerUser1 = await prisma.user.upsert({
    where: { email: "petani@ruangpangan.id" },
    update: {},
    create: {
      name: "Budi Santoso",
      email: "petani@ruangpangan.id",
      phone: "081234567890",
      passwordHash,
      role: "PETANI",
      isVerified: true,
      city: "Bandung Barat",
      province: "Jawa Barat",
      address: "Desa Cikole, Lembang, Kab. Bandung Barat",
    },
  });

  const farmerUser2 = await prisma.user.upsert({
    where: { email: "siti.petani@ruangpangan.id" },
    update: {},
    create: {
      name: "Siti Aminah",
      email: "siti.petani@ruangpangan.id",
      phone: "081298765432",
      passwordHash,
      role: "PETANI",
      isVerified: true,
      city: "Batu",
      province: "Jawa Timur",
      address: "Desa Tulungrejo, Kec. Bumiaji, Kota Batu",
    },
  });

  const consumer = await prisma.user.upsert({
    where: { email: "konsumen@ruangpangan.id" },
    update: {},
    create: {
      name: "Rina Wijaya",
      email: "konsumen@ruangpangan.id",
      phone: "081311223344",
      passwordHash,
      role: "KONSUMEN",
      isVerified: true,
      city: "Jakarta Selatan",
      province: "DKI Jakarta",
      address: "Jl. Cipete Raya No. 18, Jakarta Selatan",
    },
  });

  const businessBuyer = await prisma.user.upsert({
    where: { email: "bisnis@ruangpangan.id" },
    update: {},
    create: {
      name: "Hendra Kusuma (Restoran Nusantara)",
      email: "bisnis@ruangpangan.id",
      phone: "081555667788",
      passwordHash,
      role: "PEMBELI_BISNIS",
      isVerified: true,
      city: "Jakarta Pusat",
      province: "DKI Jakarta",
      address: "Jl. Sabang No. 22, Menteng, Jakarta Pusat",
    },
  });

  const courier = await prisma.user.upsert({
    where: { email: "kurir@ruangpangan.id" },
    update: { name: "GOPANG" },
    create: {
      name: "GOPANG",
      email: "kurir@ruangpangan.id",
      phone: "081777889900",
      passwordHash,
      role: "KURIR",
      isVerified: true,
      city: "Bandung",
      province: "Jawa Barat",
      address: "Jl. Pasteur No. 10, Bandung",
    },
  });

  // Profiles
  const farmer1 = await prisma.farmerProfile.upsert({
    where: { userId: farmerUser1.id },
    update: {},
    create: {
      userId: farmerUser1.id,
      farmName: "Kebun Segar Lembang",
      location: "Lembang, Bandung Barat",
      city: "Bandung Barat",
      province: "Jawa Barat",
      latitude: -6.8118,
      longitude: 107.6176,
      farmSizeHa: 2.5,
      bio: "Petani sayuran dataran tinggi dan hidroponik sejak 2016. Panen setiap pagi pukul 05.00 WIB.",
      isVerifiedFarmer: true,
      bankName: "BRI",
      bankAccount: "0123-01-004567-50-1",
      totalRevenue: 14500000,
      ratingAvg: 4.9,
    },
  });

  const farmer2 = await prisma.farmerProfile.upsert({
    where: { userId: farmerUser2.id },
    update: {},
    create: {
      userId: farmerUser2.id,
      farmName: "Tani Organik Bumiaji",
      location: "Bumiaji, Kota Batu",
      city: "Batu",
      province: "Jawa Timur",
      latitude: -7.8355,
      longitude: 112.5312,
      farmSizeHa: 3.2,
      bio: "Budidaya buah dan sayuran organik dataran tinggi tanpa pestisida kimia.",
      isVerifiedFarmer: true,
      bankName: "Mandiri",
      bankAccount: "144-00-0987654-3",
      totalRevenue: 9800000,
      ratingAvg: 4.8,
    },
  });

  await prisma.buyerProfile.upsert({
    where: { userId: consumer.id },
    update: {},
    create: {
      userId: consumer.id,
      businessType: "INDIVIDU",
      defaultAddress: "Jl. Cipete Raya No. 18, Jakarta Selatan",
      city: "Jakarta Selatan",
      province: "DKI Jakarta",
    },
  });

  await prisma.buyerProfile.upsert({
    where: { userId: businessBuyer.id },
    update: {},
    create: {
      userId: businessBuyer.id,
      businessName: "Restoran Nusantara Group",
      businessType: "RESTORAN",
      npwp: "01.234.567.8-021.000",
      defaultAddress: "Jl. Sabang No. 22, Menteng, Jakarta Pusat",
      city: "Jakarta Pusat",
      province: "DKI Jakarta",
    },
  });

  await prisma.courierProfile.upsert({
    where: { userId: courier.id },
    update: {},
    create: {
      userId: courier.id,
      vehicleType: "Mobil Pickup Pendingin",
      plateNumber: "D 8421 RP",
      serviceArea: "Bandung - Jabodetabek",
      isAvailable: true,
      currentLat: -6.8902,
      currentLng: 107.6101,
      totalEarnings: 3250000,
      ratingAvg: 4.9,
    },
  });

  // Products
  const productsSeed = [
    {
      slug: "tomat-merah-lembang-segar",
      name: "Tomat Merah Lembang Segar",
      farmerId: farmer1.id,
      categoryId: categories["sayuran"],
      description:
        "Tomat merah varietas unggul dari kebun Lembang pada ketinggian 1.200 mdpl. Daging buah tebal, segar, cocok untuk masakan rumahan maupun restoran.",
      pricePerKg: 14000,
      wholesalePrice: 11500,
      minWholesaleKg: 25,
      stockKg: 180,
      isOrganic: false,
      isHydroponic: false,
      ratingAvg: 4.9,
      reviewCount: 42,
      soldKg: 320,
      searchHits: 145,
      image: "/images/fresh-harvest-crate.jpg",
    },
    {
      slug: "pakcoy-hidroponik-premium",
      name: "Pakcoy Hidroponik Premium",
      farmerId: farmer1.id,
      categoryId: categories["hidroponik"],
      description:
        "Pakcoy hijau renyah ditanam menggunakan sistem hidroponik NFT bebas tanah dan bebas pestisida. Dipanen bersama akar agar kesegaran tahan lebih lama.",
      pricePerKg: 18000,
      wholesalePrice: 15000,
      minWholesaleKg: 15,
      stockKg: 95,
      isOrganic: true,
      isHydroponic: true,
      ratingAvg: 4.9,
      reviewCount: 31,
      soldKg: 210,
      searchHits: 190,
      image: "/images/hero-farmer.jpg",
    },
    {
      slug: "cabai-merah-keriting-pilihan",
      name: "Cabai Merah Keriting Pilihan",
      farmerId: farmer1.id,
      categoryId: categories["sayuran"],
      description:
        "Cabai merah keriting petik pagi dengan tingkat kepedasan mantap dan aroma segar khas dataran tinggi Jawa Barat.",
      pricePerKg: 42000,
      wholesalePrice: 37500,
      minWholesaleKg: 20,
      stockKg: 75,
      isOrganic: false,
      isHydroponic: false,
      ratingAvg: 4.8,
      reviewCount: 28,
      soldKg: 165,
      searchHits: 230,
      image: "/images/fresh-harvest-crate.jpg",
    },
    {
      slug: "wortel-organik-bumiaji",
      name: "Wortel Organik Bumiaji",
      farmerId: farmer2.id,
      categoryId: categories["organik"],
      description:
        "Wortel manis kaya beta-karoten hasil budidaya organik murni di Kota Batu. Tekstur renyah dan cocok untuk jus maupun sup.",
      pricePerKg: 16500,
      wholesalePrice: 13500,
      minWholesaleKg: 30,
      stockKg: 240,
      isOrganic: true,
      isHydroponic: false,
      ratingAvg: 4.8,
      reviewCount: 19,
      soldKg: 280,
      searchHits: 120,
      image: "/images/fresh-harvest-crate.jpg",
    },
    {
      slug: "apel-manalagi-batu-organik",
      name: "Apel Manalagi Batu Organik",
      farmerId: farmer2.id,
      categoryId: categories["buah-buahan"],
      description:
        "Apel Manalagi khas Kota Batu dengan rasa manis alami dan tekstur renyah, dipetik langsung saat matang optimal.",
      pricePerKg: 28000,
      wholesalePrice: 23500,
      minWholesaleKg: 25,
      stockKg: 150,
      isOrganic: true,
      isHydroponic: false,
      ratingAvg: 4.9,
      reviewCount: 54,
      soldKg: 410,
      searchHits: 175,
      image: "/images/hero-farmer.jpg",
    },
    {
      slug: "selada-romaine-hidroponik",
      name: "Selada Romaine Hidroponik",
      farmerId: farmer1.id,
      categoryId: categories["hidroponik"],
      description:
        "Selada romaine renyah dan bersih, favorit hotel dan restoran untuk salad segar.",
      pricePerKg: 26000,
      wholesalePrice: 21000,
      minWholesaleKg: 15,
      stockKg: 60,
      isOrganic: true,
      isHydroponic: true,
      ratingAvg: 4.9,
      reviewCount: 24,
      soldKg: 145,
      searchHits: 162,
      image: "/images/hero-farmer.jpg",
    },
    {
      slug: "beras-pandan-wangi-organik",
      name: "Beras Pandan Wangi Organik",
      farmerId: farmer2.id,
      categoryId: categories["hasil-pertanian-lainnya"],
      description:
        "Beras pulen wangi alami tanpa pemutih dan tanpa pengawet, digiling segar dari gabah petani lokal.",
      pricePerKg: 19500,
      wholesalePrice: 17000,
      minWholesaleKg: 50,
      stockKg: 500,
      isOrganic: true,
      isHydroponic: false,
      ratingAvg: 4.9,
      reviewCount: 63,
      soldKg: 820,
      searchHits: 210,
      image: "/images/fresh-harvest-crate.jpg",
    },
    {
      slug: "jeruk-keprok-batu-segar",
      name: "Jeruk Keprok Batu Segar",
      farmerId: farmer2.id,
      categoryId: categories["buah-buahan"],
      description:
        "Jeruk keprok manis segar kaya vitamin C, dipanen langsung dari kebun keluarga di lereng Arjuno.",
      pricePerKg: 22000,
      wholesalePrice: 18500,
      minWholesaleKg: 30,
      stockKg: 190,
      isOrganic: false,
      isHydroponic: false,
      ratingAvg: 4.7,
      reviewCount: 15,
      soldKg: 175,
      searchHits: 98,
      image: "/images/fresh-harvest-crate.jpg",
    },
  ];

  const createdProducts: Record<string, any> = {};
  for (const p of productsSeed) {
    const existing = await prisma.product.findUnique({ where: { slug: p.slug } });
    if (!existing) {
      const created = await prisma.product.create({
        data: {
          farmerId: p.farmerId,
          categoryId: p.categoryId,
          name: p.name,
          slug: p.slug,
          description: p.description,
          pricePerKg: p.pricePerKg,
          wholesalePrice: p.wholesalePrice,
          minWholesaleKg: p.minWholesaleKg,
          stockKg: p.stockKg,
          harvestDate: new Date(Date.now() - 86400000),
          isAvailable: true,
          isOrganic: p.isOrganic,
          isHydroponic: p.isHydroponic,
          ratingAvg: p.ratingAvg,
          reviewCount: p.reviewCount,
          soldKg: p.soldKg,
          searchHits: p.searchHits,
          images: {
            create: [{ url: p.image, isPrimary: true }],
          },
        },
      });
      createdProducts[p.slug] = created;
    } else {
      createdProducts[p.slug] = existing;
    }
  }

  // Market Prices
  const existingPrices = await prisma.marketPrice.count();
  if (existingPrices === 0) {
    await prisma.marketPrice.createMany({
      data: [
        {
          commodityName: "Cabai Merah Keriting",
          category: "Sayuran",
          region: "Jawa Barat",
          farmerPrice: 38000,
          marketPrice: 54000,
          trend: "NAIK",
          changePercent: 6.5,
        },
        {
          commodityName: "Tomat Merah",
          category: "Sayuran",
          region: "Bandung Raya",
          farmerPrice: 12000,
          marketPrice: 18500,
          trend: "STABIL",
          changePercent: 0.5,
        },
        {
          commodityName: "Pakcoy Hidroponik",
          category: "Hidroponik",
          region: "Jabodetabek",
          farmerPrice: 16500,
          marketPrice: 25000,
          trend: "NAIK",
          changePercent: 4.2,
        },
        {
          commodityName: "Beras Pandan Wangi",
          category: "Hasil Pertanian Lainnya",
          region: "Jawa Timur",
          farmerPrice: 17500,
          marketPrice: 22000,
          trend: "STABIL",
          changePercent: 1.0,
        },
        {
          commodityName: "Wortel Organik",
          category: "Organik",
          region: "Malang & Batu",
          farmerPrice: 14500,
          marketPrice: 21000,
          trend: "TURUN",
          changePercent: -2.1,
        },
      ],
    });
  }

  // Sample Order + Delivery + Payment
  const existingOrder = await prisma.order.findUnique({
    where: { orderNumber: "RP-20261215-001" },
  });
  if (!existingOrder && createdProducts["tomat-merah-lembang-segar"]) {
    const tomat = createdProducts["tomat-merah-lembang-segar"];
    const pakcoy = createdProducts["pakcoy-hidroponik-premium"];

    const order = await prisma.order.create({
      data: {
        orderNumber: "RP-20261215-001",
        buyerId: consumer.id,
        status: "DIKIRIM",
        orderType: "RETAIL",
        subtotal: 64000,
        shippingFee: 12000,
        platformFee: 3200,
        totalAmount: 76000,
        shippingAddress: "Jl. Cipete Raya No. 18, Jakarta Selatan",
        shippingCity: "Jakarta Selatan",
        notes: "Tolong pilih tomat yang segar dan tidak terlalu matang.",
        items: {
          create: [
            {
              productId: tomat.id,
              farmerId: farmer1.id,
              productName: tomat.name,
              quantityKg: 2,
              pricePerKg: 14000,
              totalPrice: 28000,
              farmerNet: 26600,
              status: "DISERAHKAN",
            },
            {
              productId: pakcoy.id,
              farmerId: farmer1.id,
              productName: pakcoy.name,
              quantityKg: 2,
              pricePerKg: 18000,
              totalPrice: 36000,
              farmerNet: 34200,
              status: "DISERAHKAN",
            },
          ],
        },
        payment: {
          create: {
            method: "QRIS",
            gatewayProvider: "MIDTRANS_SANDBOX",
            gatewayStatus: "UNCONFIGURED_SANDBOX",
            amount: 76000,
            externalRef: "SANDBOX-DEMO-001",
          },
        },
        delivery: {
          create: {
            courierId: courier.id,
            status: "DALAM_PERJALANAN",
            pickupAddress: "Desa Cikole, Lembang, Kab. Bandung Barat",
            dropoffAddress: "Jl. Cipete Raya No. 18, Jakarta Selatan",
            distanceKm: 14.2,
            courierFee: 12000,
            estimatedMins: 35,
            pickedUpAt: new Date(Date.now() - 1800000),
          },
        },
      },
    });

    // Review
    await prisma.review.create({
      data: {
        productId: tomat.id,
        userId: consumer.id,
        rating: 5,
        comment: "Tomatnya segar sekali, masih dingin dan mulus saat sampai di dapur!",
      },
    });

    // Subscription
    await prisma.subscription.create({
      data: {
        userId: consumer.id,
        packageName: "Paket Sayur Dapur",
        priceWeekly: 50000,
        status: "AKTIF",
        deliveryDay: "Senin Pagi",
        address: "Jl. Cipete Raya No. 18, Jakarta Selatan",
        nextDelivery: new Date(Date.now() + 86400000 * 3),
      },
    });

    // Notifications
    await prisma.notification.createMany({
      data: [
        {
          userId: consumer.id,
          title: "Pesanan Dalam Perjalanan",
          message: `Pesanan ${order.orderNumber} sedang diantar oleh mitra kurir GOPANG.`,
          type: "DELIVERY",
          link: "/dashboard/konsumen",
        },
        {
          userId: farmerUser1.id,
          title: "Permintaan Pasar Meningkat",
          message: "Pencarian Pakcoy Hidroponik naik 24% minggu ini di area Jabodetabek.",
          type: "SYSTEM",
          link: "/dashboard/petani",
        },
        {
          userId: courier.id,
          title: "Tugas Pengiriman Aktif",
          message: `Pengantaran ${order.orderNumber} ke Jakarta Selatan sedang berlangsung.`,
          type: "DELIVERY",
          link: "/dashboard/kurir",
        },
      ],
    });

    // Initial conversation
    const conv = await prisma.conversation.create({
      data: {
        userAId: consumer.id,
        userBId: farmerUser1.id,
        messages: {
          create: [
            {
              senderId: consumer.id,
              content: "Halo Pak Budi, apakah tomat dan pakcoy untuk pesanan hari ini sudah dipanen?",
            },
            {
              senderId: farmerUser1.id,
              content: "Sudah Bu Rina, baru kami petik pukul 05.30 pagi tadi. Sudah diserahkan ke kurir GOPANG ya!",
            },
          ],
        },
      },
    });

    console.log("Created sample order & conversation:", order.orderNumber, conv.id);
  }

  console.log("Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
