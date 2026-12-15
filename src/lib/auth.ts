import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";

export type UserRole = "ADMIN" | "PETANI" | "KONSUMEN" | "PEMBELI_BISNIS" | "KURIR";

export const SESSION_COOKIE_NAME = "rp_session";

function getJwtSecret() {
  const secret = process.env.JWT_SECRET || "ruang-pangan-dev-secret-key-2026-change-in-production";
  return new TextEncoder().encode(secret);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function signSessionToken(payload: { userId: string; role: string; email: string }) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getJwtSecret());
}

export async function verifySessionToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    return payload as { userId: string; role: UserRole; email: string };
  } catch {
    return null;
  }
}

export async function getSessionUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = await verifySessionToken(token);
  if (!payload?.userId) return null;

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      avatarUrl: true,
      isVerified: true,
      address: true,
      city: true,
      province: true,
      createdAt: true,
      farmerProfile: true,
      buyerProfile: true,
      courierProfile: true,
    },
  });

  return user;
}

export function getDashboardPathForRole(role: string): string {
  switch (role) {
    case "ADMIN":
      return "/dashboard/admin";
    case "PETANI":
      return "/dashboard/petani";
    case "PEMBELI_BISNIS":
      return "/dashboard/bisnis";
    case "KURIR":
      return "/dashboard/kurir";
    case "KONSUMEN":
    default:
      return "/dashboard/konsumen";
  }
}
