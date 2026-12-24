"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label, Card } from "@/components/ui/primitives";
import { GoogleButton, OrDivider } from "@/components/store/GoogleButton";
import { useToast } from "@/components/providers";

export default function CustomerRegisterPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/store/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Registration failed");

      await signIn("credentials", {
        email,
        password,
        portal: "customer",
        redirect: false,
      });

      toast({ title: "Welcome to Al Aisha Jewellers" });
      router.push("/account");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not register");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <Card className="p-8 space-y-6">
        <div className="text-center">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#9e7b38]">
            Private Client Circle
          </p>
          <h1 className="font-serif text-3xl mt-1">Create Account</h1>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-800 text-xs rounded-sm">
            {error}
          </div>
        )}

        <GoogleButton label="Sign up with Google" />
        <OrDivider />

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <Label>Full Name *</Label>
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
            <Label>Mobile Number *</Label>
            <Input
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0300-1234567"
            />
          </div>
          <div>
            <Label>Password (min 8 chars) *</Label>
            <Input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <Button type="submit" variant="gold" size="lg" disabled={loading} className="w-full">
            {loading ? "Creating..." : "Create Account"}
          </Button>
        </form>

        <p className="text-center text-xs text-[#6e655a]">
          Already registered?{" "}
          <Link href="/login" className="text-[#866424] font-semibold underline">
            Sign In
          </Link>
        </p>
      </Card>
    </div>
  );
}
