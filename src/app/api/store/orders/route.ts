import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { checkoutSchema } from "@/lib/validations/catalog";
import { createOrderTransaction } from "@/lib/orders/service";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { logEvent } from "@/lib/logger";

export async function POST(req: Request) {
  const ip = getClientIp(req.headers);
  const limit = checkRateLimit(`checkout:${ip}`, 15, 60 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many order attempts. Please try again shortly." },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Please complete all required checkout fields." },
      { status: 400 }
    );
  }

  try {
    const session = await auth();
    const order = await createOrderTransaction({
      ...parsed.data,
      userId: session?.user?.id ?? null,
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    logEvent("warn", {
      context: "CheckoutOrder",
      message: "Order placement rejected",
      error: err,
    });
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not place order" },
      { status: 400 }
    );
  }
}
