import type { Metadata } from "next";
import { PolicyDocumentView } from "@/components/store/PolicyDocumentView";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Return & Exchange Policy" };

export default function ReturnPolicyPage() {
  return (
    <PolicyDocumentView
      slug="return-exchange-policy"
      fallbackTitle="Return & Exchange Policy"
    />
  );
}
