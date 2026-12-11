import nodemailer from "nodemailer";
import { Resend } from "resend";
import { logEvent } from "@/lib/logger";

export interface SendEmailInput {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
}

export interface SendEmailResult {
  sent: boolean;
  provider: "smtp" | "resend" | "noop";
  messageId?: string;
  error?: string;
}

export async function sendEmail(input: SendEmailInput): Promise<SendEmailResult> {
  const provider = (process.env.EMAIL_PROVIDER || "smtp").toLowerCase();
  const from =
    process.env.EMAIL_FROM || "Al Aisha Jewellers <info@alaishajewellers.pk>";

  try {
    if (provider === "resend") {
      const apiKey = process.env.RESEND_API_KEY;
      if (!apiKey) {
        logEvent("warn", {
          context: "Email",
          message: "RESEND_API_KEY not configured; email skipped",
          meta: { subject: input.subject },
        });
        return { sent: false, provider: "noop", error: "RESEND_API_KEY missing" };
      }
      const resend = new Resend(apiKey);
      const result = await resend.emails.send({
        from,
        to: input.to,
        subject: input.subject,
        html: input.html,
        text: input.text,
        replyTo: input.replyTo,
      });
      if (result.error) {
        throw new Error(result.error.message);
      }
      return {
        sent: true,
        provider: "resend",
        messageId: result.data?.id,
      };
    }

    // Default: Nodemailer SMTP (MUKHost cPanel Email compatible)
    const host = process.env.SMTP_HOST;
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;

    if (!host || !user || !pass) {
      logEvent("warn", {
        context: "Email",
        message: "SMTP credentials not configured; email skipped in development",
        meta: { subject: input.subject, to: input.to },
      });
      return { sent: false, provider: "noop", error: "SMTP not configured" };
    }

    const port = Number(process.env.SMTP_PORT || "465");
    const secure = process.env.SMTP_SECURE !== "false" && port === 465;

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass },
    });

    const info = await transporter.sendMail({
      from,
      to: Array.isArray(input.to) ? input.to.join(", ") : input.to,
      subject: input.subject,
      html: input.html,
      text: input.text,
      replyTo: input.replyTo,
    });

    return {
      sent: true,
      provider: "smtp",
      messageId: info.messageId,
    };
  } catch (err) {
    logEvent("error", {
      context: "Email",
      message: "Failed to send email",
      meta: { subject: input.subject, provider },
      error: err,
    });
    return {
      sent: false,
      provider: provider === "resend" ? "resend" : "smtp",
      error: err instanceof Error ? err.message : "Email send failed",
    };
  }
}

export function wrapLuxuryEmailHtml(title: string, bodyHtml: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
</head>
<body style="margin:0;padding:0;background-color:#faf7f2;font-family:Georgia,'Times New Roman',serif;color:#141210;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;background-color:#ffffff;border:1px solid #e6dcc8;">
          <tr>
            <td style="background-color:#0f0e0d;padding:28px 32px;text-align:center;border-bottom:2px solid #c6a15b;">
              <p style="margin:0;color:#c6a15b;font-size:11px;letter-spacing:4px;text-transform:uppercase;font-family:Arial,sans-serif;">FINE JEWELLERY · PAKISTAN</p>
              <h1 style="margin:8px 0 0;color:#f7f2e7;font-size:26px;font-weight:normal;letter-spacing:2px;">AL AISHA JEWELLERS</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.65;color:#2c2824;">
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="background-color:#f6f1e7;padding:20px 32px;text-align:center;border-top:1px solid #e6dcc8;font-family:Arial,sans-serif;font-size:12px;color:#6e655a;">
              <p style="margin:0 0 6px;">Al Aisha Jewellers · Liberty Market, Gulberg III, Lahore, Pakistan</p>
              <p style="margin:0;">Questions? Reply to this email or contact us via WhatsApp.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
