import type { Metadata } from "next";
import { PolicyDocumentView } from "@/components/store/PolicyDocumentView";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Terms & Conditions" };

export default function TermsPage() {
  return (
    <PolicyDocumentView
      slug="terms-and-conditions"
      fallbackTitle="Terms & Conditions"
    />
  );
}
