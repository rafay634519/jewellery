"use client";

import React, { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, ShieldCheck, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/primitives";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await signIn("credentials", {
        email,
        password,
        portal: "admin",
        redirect: false,
      });

      if (res?.error) {
        if (res.error.includes("TOO_MANY_ATTEMPTS")) {
          setError("Too many login attempts. Please wait 15 minutes and try again.");
        } else {
          setError("Invalid admin credentials or insufficient role permissions.");
        }
        setLoading(false);
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Authentication failed. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0d0c0b] text-[#faf7f2] flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md border border-[#322b23] bg-[#141210] p-8 rounded-sm shadow-2xl">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full border border-[#c6a15b]/40 bg-[#c6a15b]/10 mb-4">
            <ShieldCheck className="w-6 h-6 text-[#c6a15b]" />
          </div>
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#c6a15b]">
            Al Aisha Jewellers
          </p>
          <h1 className="text-3xl font-serif mt-2">Atelier Admin Portal</h1>
          <p className="text-xs text-[#9c9184] mt-2">
            Authorized Super Admin &amp; Showroom Staff access only
          </p>
        </div>

        {error && (
          <div className="mb-5 p-3 rounded-sm bg-red-950/60 border border-red-800 text-red-200 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label className="text-[#c8bca9]">Admin Email</Label>
            <Input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@alaishajewellers.pk"
              className="bg-[#1b1815] border-[#3a3229] text-[#faf7f2] placeholder:text-[#6f6559]"
            />
          </div>

          <div>
            <Label className="text-[#c8bca9]">Password</Label>
            <Input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="bg-[#1b1815] border-[#3a3229] text-[#faf7f2] placeholder:text-[#6f6559]"
            />
          </div>

          <Button
            type="submit"
            variant="gold"
            size="lg"
            disabled={loading}
            className="w-full mt-2"
          >
            <Lock className="w-4 h-4" />
            {loading ? "Signing In..." : "Sign In to Atelier"}
          </Button>
        </form>

        <div className="mt-6 pt-5 border-t border-[#29231d] text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-[#b5a998] hover:text-[#c6a15b]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Return to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
