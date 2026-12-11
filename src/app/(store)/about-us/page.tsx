import type { Metadata } from "next";
import { PolicyDocumentView } from "@/components/store/PolicyDocumentView";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "About Us" };

export default function AboutUsPage() {
  return <PolicyDocumentView slug="about-us" fallbackTitle="About Al Aisha Jewellers" />;
}
