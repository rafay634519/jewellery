"use client";

import React, { useState } from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label, Card } from "@/components/ui/primitives";
import { useToast } from "@/components/providers";

interface StoreSettingShape {
  storeName: string;
  tagline: string;
  announcementText: string;
  announcementEnabled: boolean;
  contactEmail: string;
  contactPhone: string;
  whatsappNumber: string;
  address: string;
  instagramUrl: string;
  facebookUrl: string;
  tiktokUrl: string;
  instagramHandle: string;
  freeShippingThreshold: number;
  defaultShippingFee: number;
  codEnabled: boolean;
  codInstructions: string;
  bankTransferEnabled: boolean;
  bankName: string;
  bankAccountTitle: string;
  bankAccountNumber: string;
  bankIban: string;
  bankInstructions: string;
  easypaisaEnabled: boolean;
  easypaisaNumber: string;
  easypaisaTitle: string;
  easypaisaInstructions: string;
  jazzcashEnabled: boolean;
  jazzcashNumber: string;
  jazzcashTitle: string;
  jazzcashInstructions: string;
  cardGatewayEnabled: boolean;
  cardGatewayProvider: string;
  cardGatewayInstructions: string;
  gaMeasurementId: string | null;
  gscVerificationCode: string | null;
  defaultSeoTitle: string;
  defaultSeoDescription: string;
}

export function SettingsClient({ initialSetting }: { initialSetting: StoreSettingShape }) {
  const { toast } = useToast();
  const [form, setForm] = useState(initialSetting);
  const [saving, setSaving] = useState(false);

  function set<K extends keyof StoreSettingShape>(key: K, val: StoreSettingShape[K]) {
    setForm((prev) => ({ ...prev, [key]: val }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Save failed");
      toast({ title: "Store settings saved" });
    } catch {
      toast({ title: "Could not save settings", variant: "error" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <Card className="p-6 space-y-4">
        <h2 className="font-serif text-xl border-b border-[#efe7d8] pb-2">
          Brand, Announcement Bar &amp; Contact
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label>Store Name</Label>
            <Input
              value={form.storeName}
              onChange={(e) => set("storeName", e.target.value)}
            />
          </div>
          <div>
            <Label>Tagline</Label>
            <Input
              value={form.tagline}
              onChange={(e) => set("tagline", e.target.value)}
            />
          </div>
          <div className="sm:col-span-2">
            <Label>Announcement Bar Text</Label>
            <Input
              value={form.announcementText}
              onChange={(e) => set("announcementText", e.target.value)}
            />
            <label className="flex items-center gap-2 text-xs mt-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.announcementEnabled}
                onChange={(e) => set("announcementEnabled", e.target.checked)}
              />
              Show Announcement Bar on Storefront
            </label>
          </div>
          <div>
            <Label>Contact Email (e.g. MUKHost info@)</Label>
            <Input
              value={form.contactEmail}
              onChange={(e) => set("contactEmail", e.target.value)}
            />
          </div>
          <div>
            <Label>Phone Number</Label>
            <Input
              value={form.contactPhone}
              onChange={(e) => set("contactPhone", e.target.value)}
            />
          </div>
          <div>
            <Label>WhatsApp Number (digits only, e.g. 923001234567)</Label>
            <Input
              value={form.whatsappNumber}
              onChange={(e) => set("whatsappNumber", e.target.value)}
            />
          </div>
          <div>
            <Label>Showroom Address</Label>
            <Input
              value={form.address}
              onChange={(e) => set("address", e.target.value)}
            />
          </div>
          <div>
            <Label>Instagram URL</Label>
            <Input
              value={form.instagramUrl}
              onChange={(e) => set("instagramUrl", e.target.value)}
            />
          </div>
          <div>
            <Label>Facebook URL</Label>
            <Input
              value={form.facebookUrl}
              onChange={(e) => set("facebookUrl", e.target.value)}
            />
          </div>
        </div>
      </Card>

      <Card className="p-6 space-y-4">
        <h2 className="font-serif text-xl border-b border-[#efe7d8] pb-2">
          Delivery Rules (PKR)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label>Free Insured Delivery Threshold (PKR)</Label>
            <Input
              type="number"
              value={form.freeShippingThreshold}
              onChange={(e) => set("freeShippingThreshold", Number(e.target.value))}
            />
          </div>
          <div>
            <Label>Default Delivery Fee (PKR)</Label>
            <Input
              type="number"
              value={form.defaultShippingFee}
              onChange={(e) => set("defaultShippingFee", Number(e.target.value))}
            />
          </div>
        </div>
      </Card>

      <Card className="p-6 space-y-6">
        <h2 className="font-serif text-xl border-b border-[#efe7d8] pb-2">
          Payment Methods &amp; Account Details
        </h2>

        {/* COD */}
        <div className="p-4 border border-[#efe7d8] rounded-sm space-y-2">
          <label className="flex items-center gap-2 font-semibold text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={form.codEnabled}
              onChange={(e) => set("codEnabled", e.target.checked)}
            />
            Enable Cash on Delivery (COD)
          </label>
          <Input
            value={form.codInstructions}
            onChange={(e) => set("codInstructions", e.target.value)}
          />
        </div>

        {/* Bank Transfer */}
        <div className="p-4 border border-[#efe7d8] rounded-sm space-y-3">
          <label className="flex items-center gap-2 font-semibold text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={form.bankTransferEnabled}
              onChange={(e) => set("bankTransferEnabled", e.target.checked)}
            />
            Enable Bank Transfer (Proof Upload)
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              placeholder="Bank Name"
              value={form.bankName}
              onChange={(e) => set("bankName", e.target.value)}
            />
            <Input
              placeholder="Account Title"
              value={form.bankAccountTitle}
              onChange={(e) => set("bankAccountTitle", e.target.value)}
            />
            <Input
              placeholder="Account Number"
              value={form.bankAccountNumber}
              onChange={(e) => set("bankAccountNumber", e.target.value)}
            />
            <Input
              placeholder="IBAN"
              value={form.bankIban}
              onChange={(e) => set("bankIban", e.target.value)}
            />
          </div>
          <Textarea
            rows={2}
            value={form.bankInstructions}
            onChange={(e) => set("bankInstructions", e.target.value)}
          />
        </div>

        {/* Easypaisa & JazzCash */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 border border-[#efe7d8] rounded-sm space-y-2">
            <label className="flex items-center gap-2 font-semibold text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={form.easypaisaEnabled}
                onChange={(e) => set("easypaisaEnabled", e.target.checked)}
              />
              Enable Easypaisa
            </label>
            <Input
              placeholder="Account Title"
              value={form.easypaisaTitle}
              onChange={(e) => set("easypaisaTitle", e.target.value)}
            />
            <Input
              placeholder="Easypaisa Number"
              value={form.easypaisaNumber}
              onChange={(e) => set("easypaisaNumber", e.target.value)}
            />
            <Textarea
              rows={2}
              value={form.easypaisaInstructions}
              onChange={(e) => set("easypaisaInstructions", e.target.value)}
            />
          </div>

          <div className="p-4 border border-[#efe7d8] rounded-sm space-y-2">
            <label className="flex items-center gap-2 font-semibold text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={form.jazzcashEnabled}
                onChange={(e) => set("jazzcashEnabled", e.target.checked)}
              />
              Enable JazzCash
            </label>
            <Input
              placeholder="Account Title"
              value={form.jazzcashTitle}
              onChange={(e) => set("jazzcashTitle", e.target.value)}
            />
            <Input
              placeholder="JazzCash Number"
              value={form.jazzcashNumber}
              onChange={(e) => set("jazzcashNumber", e.target.value)}
            />
            <Textarea
              rows={2}
              value={form.jazzcashInstructions}
              onChange={(e) => set("jazzcashInstructions", e.target.value)}
            />
          </div>
        </div>

        {/* Card Gateway */}
        <div className="p-4 border border-[#efe7d8] rounded-sm space-y-3">
          <label className="flex items-center gap-2 font-semibold text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={form.cardGatewayEnabled}
              onChange={(e) => set("cardGatewayEnabled", e.target.checked)}
            />
            Enable Debit / Credit Card Gateway Adapter
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              value={form.cardGatewayProvider}
              onChange={(e) => set("cardGatewayProvider", e.target.value)}
              className="h-10 rounded-sm border border-[#d8cbb2] bg-white px-3 text-sm"
            >
              <option value="payfast">PayFast Pakistan</option>
              <option value="stripe">Stripe</option>
            </select>
            <Input
              value={form.cardGatewayInstructions}
              onChange={(e) => set("cardGatewayInstructions", e.target.value)}
            />
          </div>
        </div>
      </Card>

      <Card className="p-6 space-y-4">
        <h2 className="font-serif text-xl border-b border-[#efe7d8] pb-2">
          SEO, Google Analytics (GA4) &amp; Search Console
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label>GA4 Measurement ID (e.g. G-XXXXXXXXXX)</Label>
            <Input
              value={form.gaMeasurementId || ""}
              onChange={(e) => set("gaMeasurementId", e.target.value)}
            />
          </div>
          <div>
            <Label>Google Search Console Verification Code</Label>
            <Input
              value={form.gscVerificationCode || ""}
              onChange={(e) => set("gscVerificationCode", e.target.value)}
            />
          </div>
          <div className="sm:col-span-2">
            <Label>Default SEO Title</Label>
            <Input
              value={form.defaultSeoTitle}
              onChange={(e) => set("defaultSeoTitle", e.target.value)}
            />
          </div>
          <div className="sm:col-span-2">
            <Label>Default SEO Description</Label>
            <Textarea
              rows={2}
              value={form.defaultSeoDescription}
              onChange={(e) => set("defaultSeoDescription", e.target.value)}
            />
          </div>
        </div>
      </Card>

      <Button type="submit" variant="gold" size="lg" disabled={saving}>
        <Save className="w-4 h-4" />
        {saving ? "Saving..." : "Save All Settings"}
      </Button>
    </form>
  );
}
