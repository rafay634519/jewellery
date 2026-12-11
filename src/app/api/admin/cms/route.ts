import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/auth";
import { recordAuditLog } from "@/lib/logger";

export async function GET() {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [banners, policies, faqs, inquiries] = await Promise.all([
    prisma.banner.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.policyPage.findMany({ orderBy: { slug: "asc" } }),
    prisma.faqItem.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.contactInquiry.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
  ]);

  return NextResponse.json({ banners, policies, faqs, inquiries });
}

export async function POST(req: Request) {
  const session = await requireAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const type = body?.type;

  if (type === "banner") {
    const banner = await prisma.banner.create({
      data: {
        title: String(body.title || "New Collection"),
        subtitle: body.subtitle ? String(body.subtitle) : null,
        ctaText: body.ctaText ? String(body.ctaText) : null,
        ctaLink: body.ctaLink ? String(body.ctaLink) : "/shop",
        imageUrl: String(body.imageUrl || ""),
        placement: body.placement || "HERO",
        sortOrder: Number(body.sortOrder || 0),
        isActive: body.isActive !== false,
      },
    });
    await recordAuditLog({
      userId: session.user.id,
      actorEmail: session.user.email,
      action: "CMS_BANNER_CREATE",
      entityType: "Banner",
      entityId: banner.id,
    });
    return NextResponse.json({ banner }, { status: 201 });
  }

  if (type === "faq") {
    const faq = await prisma.faqItem.create({
      data: {
        question: String(body.question || ""),
        answer: String(body.answer || ""),
        category: String(body.category || "General"),
        sortOrder: Number(body.sortOrder || 0),
        isActive: body.isActive !== false,
      },
    });
    return NextResponse.json({ faq }, { status: 201 });
  }

  if (type === "policy") {
    const policy = await prisma.policyPage.upsert({
      where: { slug: String(body.slug) },
      update: {
        title: String(body.title),
        content: String(body.content),
        seoTitle: body.seoTitle ? String(body.seoTitle) : null,
        seoDescription: body.seoDescription ? String(body.seoDescription) : null,
      },
      create: {
        slug: String(body.slug),
        title: String(body.title),
        content: String(body.content),
        seoTitle: body.seoTitle ? String(body.seoTitle) : null,
        seoDescription: body.seoDescription ? String(body.seoDescription) : null,
      },
    });
    await recordAuditLog({
      userId: session.user.id,
      actorEmail: session.user.email,
      action: "CMS_POLICY_SAVE",
      entityType: "PolicyPage",
      entityId: policy.slug,
    });
    return NextResponse.json({ policy });
  }

  if (type === "delete_banner") {
    await prisma.banner.delete({ where: { id: String(body.id) } });
    return NextResponse.json({ deleted: true });
  }

  if (type === "delete_faq") {
    await prisma.faqItem.delete({ where: { id: String(body.id) } });
    return NextResponse.json({ deleted: true });
  }

  if (type === "inquiry_status") {
    const inquiry = await prisma.contactInquiry.update({
      where: { id: String(body.id) },
      data: { status: body.status },
    });
    return NextResponse.json({ inquiry });
  }

  return NextResponse.json({ error: "Unknown CMS action" }, { status: 400 });
}
