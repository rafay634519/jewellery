import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

type LogLevel = "info" | "warn" | "error";

interface LogPayload {
  context: string;
  message: string;
  meta?: Record<string, unknown>;
  error?: unknown;
}

export function logEvent(level: LogLevel, payload: LogPayload) {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    context: payload.context,
    message: payload.message,
    ...(payload.meta ? { meta: payload.meta } : {}),
    ...(payload.error instanceof Error
      ? {
          errorName: payload.error.name,
          errorMessage: payload.error.message,
          stack: process.env.NODE_ENV === "development" ? payload.error.stack : undefined,
        }
      : payload.error
        ? { error: String(payload.error) }
        : {}),
  };

  if (level === "error") {
    console.error(JSON.stringify(entry));
  } else if (level === "warn") {
    console.warn(JSON.stringify(entry));
  } else {
    console.info(JSON.stringify(entry));
  }
}

export async function recordAuditLog(params: {
  userId?: string | null;
  actorEmail?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  details?: Prisma.InputJsonValue;
  ipAddress?: string | null;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        userId: params.userId ?? null,
        actorEmail: params.actorEmail ?? null,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId ?? null,
        details: params.details,
        ipAddress: params.ipAddress ?? null,
      },
    });
  } catch (err) {
    logEvent("error", {
      context: "AuditLog",
      message: "Failed to persist audit log entry",
      error: err,
    });
  }
}
