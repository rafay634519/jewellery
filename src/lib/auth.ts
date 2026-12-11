import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authConfig } from "@/lib/auth.config";
import { checkRateLimit } from "@/lib/rate-limit";
import { logEvent, recordAuditLog } from "@/lib/logger";
import type { UserRole } from "@prisma/client";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  portal: z.enum(["admin", "customer"]).optional(),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        portal: { label: "Portal", type: "text" },
      },
      async authorize(rawCredentials, request) {
        const parsed = loginSchema.safeParse(rawCredentials);
        if (!parsed.success) {
          return null;
        }

        const email = parsed.data.email.toLowerCase().trim();
        const ip =
          request?.headers?.get("x-forwarded-for")?.split(",")[0]?.trim() ??
          request?.headers?.get("x-real-ip") ??
          "unknown";

        // Rate limit: max 8 attempts per 15 minutes per email+IP
        const limit = checkRateLimit(`login:${email}:${ip}`, 8, 15 * 60 * 1000);
        if (!limit.allowed) {
          logEvent("warn", {
            context: "Auth",
            message: "Login rate limit exceeded",
            meta: { email, ip },
          });
          throw new Error("TOO_MANY_ATTEMPTS");
        }

        const user = await prisma.user.findUnique({
          where: { email },
        });

        if (!user || !user.isActive) {
          return null;
        }

        if (
          parsed.data.portal === "admin" &&
          user.role !== "SUPER_ADMIN" &&
          user.role !== "STAFF"
        ) {
          return null;
        }

        const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
        if (!valid) {
          await recordAuditLog({
            userId: user.id,
            actorEmail: user.email,
            action: "LOGIN_FAILED",
            entityType: "User",
            entityId: user.id,
            ipAddress: ip,
          });
          return null;
        }

        await prisma.user.update({
          where: { id: user.id },
          data: { lastLoginAt: new Date() },
        });

        await recordAuditLog({
          userId: user.id,
          actorEmail: user.email,
          action: "LOGIN_SUCCESS",
          entityType: "User",
          entityId: user.id,
          ipAddress: ip,
        });

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        };
      },
    }),
  ],
});

export function isAdminRole(role?: UserRole | string | null): boolean {
  return role === "SUPER_ADMIN" || role === "STAFF";
}

export async function getCurrentUser() {
  const session = await auth();
  return session?.user ?? null;
}

export async function requireAdminSession() {
  const session = await auth();
  if (!session?.user || !isAdminRole(session.user.role)) {
    return null;
  }
  return session;
}

export async function requireSuperAdminSession() {
  const session = await auth();
  if (!session?.user || session.user.role !== "SUPER_ADMIN") {
    return null;
  }
  return session;
}
