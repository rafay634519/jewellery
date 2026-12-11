"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MapPin, Phone, Mail, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/providers";

export function StoreFooter({
  storeName,
  address,
  contactPhone,
  contactEmail,
  instagramUrl,
  instagramHandle,
}: {
  storeName: string;
  address: string;
  contactPhone: string;
  contactEmail: string;
  instagramUrl: string;
  instagramHandle: string;
}) {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function subscribe(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/store/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not subscribe");
      toast({
        title: "Welcome to the Al Aisha Circle",
        description: "You will receive exclusive previews and bridal drops.",
      });
      setEmail("");
    } catch (err) {
      toast({
        title: "Subscription failed",
        description: err instanceof Error ? err.message : "Error",
        variant: "error",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <footer className="bg-[#0d0c0b] text-[#d8cbb2] border-t border-[#c6a15b]/40 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Brand */}
        <div className="space-y-4">
          <h3 className="font-serif text-2xl tracking-[0.12em] uppercase text-[#faf7f2]">
            {storeName}
          </h3>
          <p className="text-xs leading-relaxed text-[#a89c8b]">
            Heirloom 22K hallmarked gold rings, bridal polki solitaires, and artisanal kundan earrings handcrafted in Pakistan with insured nationwide delivery.
          </p>
          <div className="space-y-2 text-xs text-[#c8bca9]">
            <p className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#c6a15b] shrink-0 mt-0.5" />
              {address}
            </p>
            <p className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#c6a15b] shrink-0" />
              {contactPhone}
            </p>
            <p className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#c6a15b] shrink-0" />
              {contactEmail}
            </p>
          </div>
        </div>

        {/* Collections */}
        <div className="space-y-3">
          <h4 className="font-serif text-lg text-[#faf7f2]">Collections</h4>
          <ul className="space-y-2 text-xs">
            <li><Link href="/shop" className="hover:text-[#c6a15b]">All Fine Jewellery</Link></li>
            <li><Link href="/rings" className="hover:text-[#c6a15b]">Gold &amp; Solitaire Rings</Link></li>
            <li><Link href="/earrings" className="hover:text-[#c6a15b]">Jhumkas &amp; Earrings</Link></li>
            <li><Link href="/shop?newArrival=true" className="hover:text-[#c6a15b]">New Arrivals</Link></li>
            <li><Link href="/shop?bestSeller=true" className="hover:text-[#c6a15b]">Best Sellers</Link></li>
            <li><Link href="/track-order" className="hover:text-[#c6a15b]">Track Your Order</Link></li>
          </ul>
        </div>

        {/* Policies */}
        <div className="space-y-3">
          <h4 className="font-serif text-lg text-[#faf7f2]">Client Care &amp; Policies</h4>
          <ul className="space-y-2 text-xs">
            <li><Link href="/about-us" className="hover:text-[#c6a15b]">About Us</Link></li>
            <li><Link href="/contact" className="hover:text-[#c6a15b]">Contact Concierge</Link></li>
            <li><Link href="/faq" className="hover:text-[#c6a15b]">Frequently Asked Questions</Link></li>
            <li><Link href="/shipping-policy" className="hover:text-[#c6a15b]">Insured Shipping Policy</Link></li>
            <li><Link href="/return-exchange-policy" className="hover:text-[#c6a15b]">Return &amp; Exchange Policy</Link></li>
            <li><Link href="/privacy-policy" className="hover:text-[#c6a15b]">Privacy Policy</Link></li>
            <li><Link href="/terms-and-conditions" className="hover:text-[#c6a15b]">Terms &amp; Conditions</Link></li>
          </ul>
        </div>

        {/* Newsletter */}
        <div className="space-y-3">
          <h4 className="font-serif text-lg text-[#faf7f2]">The Private List</h4>
          <p className="text-xs text-[#a89c8b]">
            Receive invitations to seasonal bridal previews and private collector releases.
          </p>
          <form onSubmit={subscribe} className="space-y-2">
            <Input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email address"
              className="bg-[#191613] border-[#383027] text-[#faf7f2] placeholder:text-[#7a6f61]"
            />
            <Button
              type="submit"
              variant="gold"
              disabled={submitting}
              className="w-full"
            >
              {submitting ? "Subscribing..." : "Subscribe"}
            </Button>
          </form>
          {instagramUrl && (
            <a
              href={instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-xs text-[#c6a15b] hover:underline pt-2"
            >
              <Share2 className="w-4 h-4" />
              Follow {instagramHandle}
            </a>
          )}
        </div>
      </div>

      <div className="border-t border-[#221d18] py-5 px-4 text-center text-[11px] text-[#7f7466]">
        © {new Date().getFullYear()} {storeName}. All rights reserved. Prices in Pakistani Rupees (PKR).
      </div>
    </footer>
  );
}
