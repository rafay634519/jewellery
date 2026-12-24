import { prisma } from "@/lib/prisma";
import { CartProvider } from "@/components/store/CartContext";
import { StoreHeader } from "@/components/store/StoreHeader";
import { StoreFooter } from "@/components/store/StoreFooter";
import { MobileBottomNav } from "@/components/store/MobileBottomNav";
import { WhatsAppButton } from "@/components/store/WhatsAppButton";
import { AnalyticsScript } from "@/components/AnalyticsScript";

export const dynamic = "force-dynamic";

export default async function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const setting = await prisma.storeSetting
    .findUnique({ where: { id: "default" } })
    .catch(() => null);

  const storeName = setting?.storeName || "Al Aisha Jewellers";
  const announcementText =
    setting?.announcementText ||
    "Complimentary Insured Delivery Across Pakistan on Orders Above PKR 25,000";
  const announcementEnabled = setting?.announcementEnabled ?? true;

  return (
    <CartProvider>
      <AnalyticsScript measurementId={setting?.gaMeasurementId} />
      <div className="min-h-screen flex flex-col pb-16 lg:pb-0">
        <StoreHeader
          storeName={storeName}
          announcementText={announcementText}
          announcementEnabled={announcementEnabled}
        />
        <main className="flex-1">{children}</main>
        <StoreFooter
          storeName={storeName}
          address={setting?.address || "Liberty Market, Gulberg III, Lahore, Pakistan"}
          contactPhone={setting?.contactPhone || "+92 300 1234567"}
          contactEmail={setting?.contactEmail || "info@alaishajewellers.pk"}
          instagramUrl={setting?.instagramUrl || "https://instagram.com/alaishajewellers"}
          instagramHandle={setting?.instagramHandle || "@alaishajewellers"}
        />
        <MobileBottomNav />
        <WhatsAppButton whatsappNumber={setting?.whatsappNumber || "923001234567"} />
      </div>
    </CartProvider>
  );
}
