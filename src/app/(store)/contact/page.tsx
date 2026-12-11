"use client";

import React, { useState } from "react";
import { Send, MapPin, Phone, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label, Card } from "@/components/ui/primitives";
import { useToast } from "@/components/providers";

export default function ContactPage() {
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    try {
      const res = await fetch("/api/store/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not send message");
      toast({
        title: "Inquiry received",
        description: "Our concierge team will reply shortly.",
      });
      setName("");
      setEmail("");
      setPhone("");
      setSubject("");
      setMessage("");
    } catch (err) {
      toast({
        title: "Submission failed",
        description: err instanceof Error ? err.message : "Error",
        variant: "error",
      });
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
      <div className="border-b border-[#e5dac4] pb-6">
        <p className="text-[11px] uppercase tracking-[0.28em] text-[#9e7b38]">
          Private Appointments &amp; Support
        </p>
        <h1 className="font-serif text-4xl mt-1">Contact Al Aisha Jewellers</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="p-6 space-y-5 bg-[#0d0c0b] text-[#faf7f2] border-[#c6a15b]/40 h-fit">
          <h2 className="font-serif text-2xl text-[#c6a15b]">Lahore Atelier</h2>
          <p className="text-xs text-[#c8bca9] leading-relaxed">
            Book a private bridal viewing or inquire about custom ring sizing, 22K gold orders, and insured nationwide delivery.
          </p>
          <div className="space-y-3 text-sm">
            <p className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#c6a15b] shrink-0 mt-1" />
              Liberty Market, Gulberg III, Lahore, Pakistan
            </p>
            <p className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-[#c6a15b] shrink-0" />
              +92 300 1234567
            </p>
            <p className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-[#c6a15b] shrink-0" />
              info@alaishajewellers.pk
            </p>
          </div>
        </Card>

        <Card className="lg:col-span-2 p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label>Your Name *</Label>
                <Input required value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div>
                <Label>Email Address *</Label>
                <Input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div>
                <Label>Phone / WhatsApp</Label>
                <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
              <div>
                <Label>Subject *</Label>
                <Input
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Bridal Ring Inquiry / Order Support"
                />
              </div>
            </div>
            <div>
              <Label>Message *</Label>
              <Textarea
                required
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>
            <Button type="submit" variant="gold" size="lg" disabled={sending}>
              <Send className="w-4 h-4" />
              {sending ? "Sending..." : "Send Inquiry"}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
