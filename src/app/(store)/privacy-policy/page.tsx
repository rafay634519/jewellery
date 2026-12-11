import type { Metadata } from "next";
import { PolicyDocumentView } from "@/components/store/PolicyDocumentView";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPolicyPage() {
  return <PolicyDocumentView slug="privacy-policy" fallbackTitle="Privacy Policy" />;
}
