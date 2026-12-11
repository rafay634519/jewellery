"use client";

import React, { useState } from "react";
import { Plus, Trash2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label, Card, Badge } from "@/components/ui/primitives";
import { useToast } from "@/components/providers";

interface BannerRow {
  id: string;
  title: string;
  subtitle: string | null;
  ctaText: string | null;
  ctaLink: string | null;
  imageUrl: string;
  placement: string;
  sortOrder: number;
  isActive: boolean;
}

interface PolicyRow {
  id: string;
  slug: string;
  title: string;
  content: string;
  seoTitle: string | null;
  seoDescription: string | null;
}

interface FaqRow {
  id: string;
  question: string;
  answer: string;
  category: string;
  sortOrder: number;
}

interface InquiryRow {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  status: string;
  createdAt: string | Date;
}

export function CmsClient({
  initialBanners,
  initialPolicies,
  initialFaqs,
  initialInquiries,
}: {
  initialBanners: BannerRow[];
  initialPolicies: PolicyRow[];
  initialFaqs: FaqRow[];
  initialInquiries: InquiryRow[];
}) {
  const { toast } = useToast();
  const [tab, setTab] = useState<"banners" | "policies" | "faqs" | "inquiries">("banners");
  const [banners, setBanners] = useState(initialBanners);
  const [policies, setPolicies] = useState(initialPolicies);
  const [faqs, setFaqs] = useState(initialFaqs);
  const [inquiries, setInquiries] = useState(initialInquiries);

  // Banner draft
  const [bTitle, setBTitle] = useState("");
  const [bSubtitle, setBSubtitle] = useState("");
  const [bCtaText, setBCtaText] = useState("Shop Now");
  const [bCtaLink, setBCtaLink] = useState("/shop");
  const [bImageUrl, setBImageUrl] = useState("");

  // Policy draft
  const [selectedSlug, setSelectedSlug] = useState(initialPolicies[0]?.slug || "about-us");
  const activePolicy = policies.find((p) => p.slug === selectedSlug) || policies[0];
  const [pTitle, setPTitle] = useState(activePolicy?.title || "");
  const [pContent, setPContent] = useState(activePolicy?.content || "");

  // FAQ draft
  const [fQuestion, setFQuestion] = useState("");
  const [fAnswer, setFAnswer] = useState("");
  const [fCategory, setFCategory] = useState("General");

  async function refreshCms() {
    const res = await fetch("/api/admin/cms");
    const data = await res.json();
    if (data.banners) setBanners(data.banners);
    if (data.policies) setPolicies(data.policies);
    if (data.faqs) setFaqs(data.faqs);
    if (data.inquiries) setInquiries(data.inquiries);
  }

  async function addBanner(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/cms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "banner",
        title: bTitle,
        subtitle: bSubtitle,
        ctaText: bCtaText,
        ctaLink: bCtaLink,
        imageUrl: bImageUrl,
        placement: "HERO",
        sortOrder: banners.length + 1,
      }),
    });
    if (res.ok) {
      toast({ title: "Banner added" });
      setBTitle("");
      setBSubtitle("");
      setBImageUrl("");
      await refreshCms();
    }
  }

  async function deleteBanner(id: string) {
    await fetch("/api/admin/cms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "delete_banner", id }),
    });
    await refreshCms();
  }

  async function savePolicy(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/cms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "policy",
        slug: selectedSlug,
        title: pTitle,
        content: pContent,
      }),
    });
    if (res.ok) {
      toast({ title: "Policy page updated" });
      await refreshCms();
    }
  }

  async function addFaq(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/cms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "faq",
        question: fQuestion,
        answer: fAnswer,
        category: fCategory,
        sortOrder: faqs.length + 1,
      }),
    });
    if (res.ok) {
      toast({ title: "FAQ added" });
      setFQuestion("");
      setFAnswer("");
      await refreshCms();
    }
  }

  async function deleteFaq(id: string) {
    await fetch("/api/admin/cms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "delete_faq", id }),
    });
    await refreshCms();
  }

  async function markInquiry(id: string, status: string) {
    await fetch("/api/admin/cms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "inquiry_status", id, status }),
    });
    await refreshCms();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 border-b border-[#e5dac4] pb-3">
        {(
          [
            ["banners", "Hero Banners"],
            ["policies", "Policy & About Pages"],
            ["faqs", "FAQ Manager"],
            ["inquiries", `Contact Inquiries (${inquiries.length})`],
          ] as const
        ).map(([key, label]) => (
          <Button
            key={key}
            variant={tab === key ? "default" : "outline"}
            size="sm"
            onClick={() => setTab(key)}
          >
            {label}
          </Button>
        ))}
      </div>

      {tab === "banners" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="p-5 h-fit">
            <h2 className="font-serif text-xl mb-4">Add Hero Banner</h2>
            <form onSubmit={addBanner} className="space-y-3">
              <div>
                <Label>Headline *</Label>
                <Input
                  required
                  value={bTitle}
                  onChange={(e) => setBTitle(e.target.value)}
                  placeholder="Royal Eid Collection"
                />
              </div>
              <div>
                <Label>Subtitle</Label>
                <Input
                  value={bSubtitle}
                  onChange={(e) => setBSubtitle(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label>Button Text</Label>
                  <Input
                    value={bCtaText}
                    onChange={(e) => setBCtaText(e.target.value)}
                  />
                </div>
                <div>
                  <Label>Link</Label>
                  <Input
                    value={bCtaLink}
                    onChange={(e) => setBCtaLink(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <Label>Banner Image URL *</Label>
                <Input
                  required
                  value={bImageUrl}
                  onChange={(e) => setBImageUrl(e.target.value)}
                  placeholder="https://..."
                />
              </div>
              <Button type="submit" variant="gold" className="w-full">
                <Plus className="w-4 h-4" /> Add Banner
              </Button>
            </form>
          </Card>

          <div className="lg:col-span-2 space-y-3">
            {banners.map((b) => (
              <Card key={b.id} className="p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="font-semibold">{b.title}</p>
                  <p className="text-xs text-[#6e655a]">{b.subtitle}</p>
                  <p className="text-[11px] text-[#866424] mt-1">
                    CTA: {b.ctaText} → {b.ctaLink}
                  </p>
                </div>
                <Button size="icon" variant="ghost" onClick={() => deleteBanner(b.id)}>
                  <Trash2 className="w-4 h-4 text-red-700" />
                </Button>
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === "policies" && (
        <Card className="p-6 space-y-4">
          <div>
            <Label>Select Page</Label>
            <select
              value={selectedSlug}
              onChange={(e) => {
                const slug = e.target.value;
                setSelectedSlug(slug);
                const found = policies.find((p) => p.slug === slug);
                if (found) {
                  setPTitle(found.title);
                  setPContent(found.content);
                }
              }}
              className="flex h-10 w-full max-w-md rounded-sm border border-[#d8cbb2] bg-white px-3 text-sm"
            >
              {policies.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.title} (/{p.slug})
                </option>
              ))}
            </select>
          </div>
          <form onSubmit={savePolicy} className="space-y-4">
            <div>
              <Label>Page Title</Label>
              <Input value={pTitle} onChange={(e) => setPTitle(e.target.value)} />
            </div>
            <div>
              <Label>Content (Markdown Supported)</Label>
              <Textarea
                rows={12}
                value={pContent}
                onChange={(e) => setPContent(e.target.value)}
              />
            </div>
            <Button type="submit" variant="gold">
              <Save className="w-4 h-4" /> Save Policy Content
            </Button>
          </form>
        </Card>
      )}

      {tab === "faqs" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="p-5 h-fit">
            <h2 className="font-serif text-xl mb-4">Add FAQ</h2>
            <form onSubmit={addFaq} className="space-y-3">
              <div>
                <Label>Category</Label>
                <Input
                  value={fCategory}
                  onChange={(e) => setFCategory(e.target.value)}
                />
              </div>
              <div>
                <Label>Question *</Label>
                <Input
                  required
                  value={fQuestion}
                  onChange={(e) => setFQuestion(e.target.value)}
                />
              </div>
              <div>
                <Label>Answer *</Label>
                <Textarea
                  required
                  rows={4}
                  value={fAnswer}
                  onChange={(e) => setFAnswer(e.target.value)}
                />
              </div>
              <Button type="submit" variant="gold" className="w-full">
                Add FAQ
              </Button>
            </form>
          </Card>

          <div className="lg:col-span-2 space-y-3">
            {faqs.map((f) => (
              <Card key={f.id} className="p-4 flex justify-between gap-4">
                <div>
                  <Badge variant="gold">{f.category}</Badge>
                  <p className="font-semibold mt-1">{f.question}</p>
                  <p className="text-sm text-[#4b433a] mt-1">{f.answer}</p>
                </div>
                <Button size="icon" variant="ghost" onClick={() => deleteFaq(f.id)}>
                  <Trash2 className="w-4 h-4 text-red-700" />
                </Button>
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === "inquiries" && (
        <div className="space-y-3">
          {inquiries.map((inq) => (
            <Card key={inq.id} className="p-5 flex flex-col sm:flex-row justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{inq.subject}</span>
                  <Badge variant={inq.status === "NEW" ? "warning" : "success"}>
                    {inq.status}
                  </Badge>
                </div>
                <p className="text-xs text-[#6e655a] mt-0.5">
                  {inq.name} · {inq.email} {inq.phone ? `· ${inq.phone}` : ""}
                </p>
                <p className="text-sm mt-2">{inq.message}</p>
              </div>
              <div className="flex items-start gap-2 shrink-0">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => markInquiry(inq.id, "REPLIED")}
                >
                  Mark Replied
                </Button>
              </div>
            </Card>
          ))}
          {inquiries.length === 0 && (
            <Card className="p-8 text-center text-[#6e655a]">No contact inquiries yet.</Card>
          )}
        </div>
      )}
    </div>
  );
}
