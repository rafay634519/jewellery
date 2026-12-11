import type { Metadata } from "next";
import { PolicyDocumentView } from "@/components/store/PolicyDocumentView";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Shipping Policy" };

export default function ShippingPolicyPage() {
  return (
    <PolicyDocumentView
      slug="shipping-policy"
      fallbackTitle="Shipping & Insured Delivery Policy"
    />
  );
}
