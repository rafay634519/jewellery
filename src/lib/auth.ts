import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { randomBytes } from "crypto";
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

const googleEnabled = Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ account, profile }) {
      if (account?.provider !== "google") return true;
      const email = profile?.email?.toLowerCase().trim();
      // Only accept Google accounts with a verified email address
      if (!email || profile?.email_verified !== true) return false;

      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) {
        if (!existing.isActive) return false;
        await prisma.user.update({
          where: { id: existing.id },
          data: { lastLoginAt: new Date() },
        });
        return true;
      }

      // First-time Google sign-in: create a customer account.
      // Random password hash means password login is impossible until reset.
      const passwordHash = await bcrypt.hash(randomBytes(32).toString("hex"), 10);
      await prisma.user.create({
        data: {
          name: (profile?.name as string | undefined)?.trim() || email.split("@")[0],
          email,
          passwordHash,
          role: "CUSTOMER",
          lastLoginAt: new Date(),
        },
      });
      return true;
    },
    async jwt({ token, user, account }) {
      if (account?.provider === "google") {
        // Replace Google's profile id with our database user id and role
        const dbUser = await prisma.user.findUnique({
          where: { email: (token.email as string).toLowerCase() },
        });
        if (!dbUser) return token;
        token.id = dbUser.id;
        token.role = dbUser.role;
        token.name = dbUser.name;
        return token;
      }
      if (user) {
        token.id = user.id;
        token.role = user.role as UserRole;
      }
      return token;
    },
  },
  providers: [
    ...(googleEnabled
      ? [
          Google({
            clientId: process.env.AUTH_GOOGLE_ID,
            clientSecret: process.env.AUTH_GOOGLE_SECRET,
          }),
        ]
      : []),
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
