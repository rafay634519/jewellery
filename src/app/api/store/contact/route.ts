import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { sendEmail, wrapLuxuryEmailHtml } from "@/lib/email";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const contactSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  phone: z.string().max(25).optional(),
  subject: z.string().min(2).max(140),
  message: z.string().min(10).max(2000),
});

export async function POST(req: Request) {
  const ip = getClientIp(req.headers);
  const limit = checkRateLimit(`contact:${ip}`, 5, 30 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many messages sent. Please wait before trying again." },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid contact form data" },
      { status: 400 }
    );
  }

  const inquiry = await prisma.contactInquiry.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase().trim(),
      phone: parsed.data.phone || null,
      subject: parsed.data.subject,
      message: parsed.data.message,
    },
  });

  const setting = await prisma.storeSetting.findUnique({ where: { id: "default" } });
  const adminEmail = setting?.contactEmail || process.env.SMTP_USER;
  if (adminEmail) {
    await sendEmail({
      to: adminEmail,
      replyTo: inquiry.email,
      subject: `[Contact Form] ${inquiry.subject} — ${inquiry.name}`,
      html: wrapLuxuryEmailHtml(
        "New Storefront Inquiry",
        `<p><strong>From:</strong> ${inquiry.name} (${inquiry.email})</p>
         <p><strong>Phone:</strong> ${inquiry.phone || "N/A"}</p>
         <p><strong>Subject:</strong> ${inquiry.subject}</p>
         <p><strong>Message:</strong><br/>${inquiry.message.replace(/\n/g, "<br/>")}</p>`
      ),
    });
  }

  return NextResponse.json({ inquiryId: inquiry.id }, { status: 201 });
}
