import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { buildPaymentMethodConfigs } from "@/lib/payments";
import { CheckoutClient } from "@/components/store/CheckoutClient";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const [setting, session] = await Promise.all([
    prisma.storeSetting.upsert({
      where: { id: "default" },
      update: {},
      create: { id: "default" },
    }),
    auth(),
  ]);

  let prefillUser = undefined;
  if (session?.user?.id) {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: {
        addresses: { orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }], take: 1 },
      },
    });
    if (user) {
      const addr = user.addresses[0];
      prefillUser = {
        name: addr?.fullName || user.name,
        email: user.email,
        phone: addr?.phone || user.phone || "",
        province: addr?.province,
        city: addr?.city,
        streetAddress: addr?.streetAddress,
        postalCode: addr?.postalCode || undefined,
      };
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="mb-8 border-b border-[#e5dac4] pb-5">
        <p className="text-[11px] uppercase tracking-[0.28em] text-[#9e7b38]">
          Al Aisha Jewellers
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl mt-1">Secure Checkout</h1>
      </div>

      <CheckoutClient
        paymentMethods={buildPaymentMethodConfigs(setting)}
        freeShippingThreshold={setting.freeShippingThreshold}
        defaultShippingFee={setting.defaultShippingFee}
        provinceShippingRates={
          (setting.provinceShippingRates as Record<string, number> | null) ?? null
        }
        prefillUser={prefillUser}
      />
    </div>
  );
}
