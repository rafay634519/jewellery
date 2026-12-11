import { prisma } from "@/lib/prisma";
import { SettingsClient } from "@/components/admin/SettingsClient";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const setting = await prisma.storeSetting.upsert({
    where: { id: "default" },
    update: {},
    create: { id: "default" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-[#141210]">Store, Payment &amp; SEO Settings</h1>
        <p className="text-sm text-[#6e655a]">
          Configure bank accounts, Easypaisa/JazzCash, shipping thresholds, and analytics.
        </p>
      </div>
      <SettingsClient initialSetting={setting} />
    </div>
  );
}
