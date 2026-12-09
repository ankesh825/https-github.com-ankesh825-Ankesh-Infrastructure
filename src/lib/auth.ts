import { cookies, headers } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";

const SESSION_COOKIE = "ankesh_session";
const DEV_FALLBACK_SECRET = "ankesh-infra-dev-secret-change-in-production-min-32-chars";

export function getJwtSecret(): Uint8Array {
  const envSecret = process.env.AUTH_SECRET?.trim();
  if (process.env.NODE_ENV === "production") {
    if (!envSecret || envSecret.length < 32 || envSecret.includes("change-in-production") || envSecret.includes("replace-with")) {
      throw new Error("AUTH_SECRET must be set to a cryptographically random 32+ character string in production.");
    }
    return new TextEncoder().encode(envSecret);
  }
  return new TextEncoder().encode(envSecret || DEV_FALLBACK_SECRET);
}

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  roles: string[];
  permissions: string[];
  customerId?: string | null;
  vendorId?: string | null;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createSessionToken(userId: string): Promise<string> {
  return new SignJWT({ sub: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(getJwtSecret());
}

export async function verifySessionToken(token: string): Promise<{ sub: string } | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (typeof payload.sub === "string" && payload.sub.length > 0) {
      return { sub: payload.sub };
    }
    return null;
  } catch {
    return null;
  }
}

export async function setSessionCookie(token: string) {
  const cookieStore = await cookies();
  const headerStore = await headers();
  const isHttps =
    headerStore.get("x-forwarded-proto") === "https" ||
    process.env.COOKIE_SECURE === "true";
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: 60 * 60 * 24,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const verified = await verifySessionToken(token);
  if (!verified) return null;

  const user = await prisma.user.findUnique({
    where: { id: verified.sub },
    include: {
      customerProfile: { select: { id: true } },
      vendorProfile: { select: { id: true } },
      userRoles: {
        include: {
          role: {
            include: {
              rolePermissions: {
                include: { permission: true },
              },
            },
          },
        },
      },
    },
  });

  if (!user || !user.isActive || user.deletedAt) return null;

  const roles = user.userRoles.map((ur) => ur.role.code);
  const permSet = new Set<string>();
  for (const ur of user.userRoles) {
    for (const rp of ur.role.rolePermissions) {
      permSet.add(rp.permission.code);
    }
  }

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    roles,
    permissions: Array.from(permSet),
    customerId: user.customerProfile?.id ?? null,
    vendorId: user.vendorProfile?.id ?? null,
  };
}

export function hasRole(user: SessionUser | null, roleCode: string): boolean {
  if (!user) return false;
  return user.roles.includes("FOUNDER") || user.roles.includes(roleCode);
}

export function hasPermission(user: SessionUser | null, permCode: string): boolean {
  if (!user) return false;
  if (user.roles.includes("FOUNDER")) return true;
  return user.permissions.includes(permCode);
}
