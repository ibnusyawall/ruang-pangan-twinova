import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Tidak terautentikasi." }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const conversationId = searchParams.get("conversationId");

  if (conversationId) {
    const messages = await prisma.message.findMany({
      where: { conversationId },
      include: { sender: { select: { id: true, name: true, role: true } } },
      orderBy: { createdAt: "asc" },
    });
    return NextResponse.json({ messages });
  }

  const rawConvs = await prisma.conversation.findMany({
    where: {
      OR: [{ userAId: user.id }, { userBId: user.id }],
    },
    include: {
      userA: { select: { id: true, name: true, role: true, city: true } },
      userB: { select: { id: true, name: true, role: true, city: true } },
      messages: { orderBy: { createdAt: "desc" }, take: 1 },
    },
    orderBy: { updatedAt: "desc" },
  });

  const conversations = rawConvs.map((c) => ({
    id: c.id,
    peer: c.userAId === user.id ? c.userB : c.userA,
    lastMessage: c.messages[0] || null,
    updatedAt: c.updatedAt,
  }));

  const contacts = await prisma.user.findMany({
    where: { id: { not: user.id } },
    select: { id: true, name: true, role: true, city: true },
    take: 12,
  });

  return NextResponse.json({ conversations, contacts });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Tidak terautentikasi." }, { status: 401 });
  }

  const { conversationId, recipientId, content, imageUrl, locationLabel, initOnly } =
    await req.json();

  let targetConvId = conversationId;

  if (!targetConvId && recipientId) {
    const [a, b] = [user.id, recipientId].sort();
    let conv = await prisma.conversation.findUnique({
      where: { userAId_userBId: { userAId: a, userBId: b } },
    });
    if (!conv) {
      conv = await prisma.conversation.create({
        data: { userAId: a, userBId: b },
      });
    }
    targetConvId = conv.id;
    if (initOnly) {
      return NextResponse.json({ conversation: conv });
    }
  }

  if (!targetConvId || !content) {
    return NextResponse.json({ error: "Pesan tidak boleh kosong." }, { status: 400 });
  }

  const msg = await prisma.message.create({
    data: {
      conversationId: targetConvId,
      senderId: user.id,
      content: String(content).trim(),
      imageUrl: imageUrl || null,
      locationLabel: locationLabel || null,
    },
  });

  await prisma.conversation.update({
    where: { id: targetConvId },
    data: { updatedAt: new Date() },
  });

  return NextResponse.json({ message: msg }, { status: 201 });
}
