import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/auth";
import { recordAuditLog } from "@/lib/logger";

export async function GET() {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const setting = await prisma.storeSetting.upsert({
    where: { id: "default" },
    update: {},
    create: { id: "default" },
  });

  return NextResponse.json({ setting });
}

export async function PUT(req: Request) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const setting = await prisma.storeSetting.upsert({
    where: { id: "default" },
    update: {
      storeName: body.storeName,
      tagline: body.tagline,
      announcementText: body.announcementText,
      announcementEnabled: Boolean(body.announcementEnabled),
      contactEmail: body.contactEmail,
      contactPhone: body.contactPhone,
      whatsappNumber: body.whatsappNumber,
      address: body.address,
      instagramUrl: body.instagramUrl,
      facebookUrl: body.facebookUrl,
      tiktokUrl: body.tiktokUrl,
      instagramHandle: body.instagramHandle,
      freeShippingThreshold: Number(body.freeShippingThreshold ?? 25000),
      defaultShippingFee: Number(body.defaultShippingFee ?? 350),
      provinceShippingRates: body.provinceShippingRates ?? undefined,
      codEnabled: Boolean(body.codEnabled),
      codInstructions: body.codInstructions,
      bankTransferEnabled: Boolean(body.bankTransferEnabled),
      bankName: body.bankName,
      bankAccountTitle: body.bankAccountTitle,
      bankAccountNumber: body.bankAccountNumber,
      bankIban: body.bankIban,
      bankInstructions: body.bankInstructions,
      easypaisaEnabled: Boolean(body.easypaisaEnabled),
      easypaisaNumber: body.easypaisaNumber,
      easypaisaTitle: body.easypaisaTitle,
      easypaisaInstructions: body.easypaisaInstructions,
      jazzcashEnabled: Boolean(body.jazzcashEnabled),
      jazzcashNumber: body.jazzcashNumber,
      jazzcashTitle: body.jazzcashTitle,
      jazzcashInstructions: body.jazzcashInstructions,
      cardGatewayEnabled: Boolean(body.cardGatewayEnabled),
      cardGatewayProvider: body.cardGatewayProvider,
      cardGatewayInstructions: body.cardGatewayInstructions,
      gaMeasurementId: body.gaMeasurementId || null,
      gscVerificationCode: body.gscVerificationCode || null,
      defaultSeoTitle: body.defaultSeoTitle,
      defaultSeoDescription: body.defaultSeoDescription,
    },
    create: { id: "default" },
  });

  await recordAuditLog({
    userId: session.user.id,
    actorEmail: session.user.email,
    action: "STORE_SETTINGS_UPDATE",
    entityType: "StoreSetting",
    entityId: "default",
  });

  return NextResponse.json({ setting });
}
