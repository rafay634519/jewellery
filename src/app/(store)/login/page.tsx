"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label, Card } from "@/components/ui/primitives";
import { GoogleButton, OrDivider } from "@/components/store/GoogleButton";

export default function CustomerLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await signIn("credentials", {
      email,
      password,
      portal: "customer",
      redirect: false,
    });
    setLoading(false);

    if (res?.error) {
      setError(
        res.error.includes("TOO_MANY_ATTEMPTS")
          ? "Too many login attempts. Please wait 15 minutes."
          : "Invalid email or password."
      );
      return;
    }

    router.push("/account");
    router.refresh();
  }

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <Card className="p-8 space-y-6">
        <div className="text-center">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#9e7b38]">
            Al Aisha Jewellers
          </p>
          <h1 className="font-serif text-3xl mt-1">Client Sign In</h1>
          <p className="text-xs text-[#6e655a] mt-1">
            Access your orders, PDF invoices, and saved addresses.
          </p>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-800 text-xs rounded-sm">
            {error}
          </div>
        )}

        <GoogleButton label="Sign in with Google" />
        <OrDivider />

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label>Email Address</Label>
            <Input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <Label>Password</Label>
            <Input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <Button type="submit" variant="gold" size="lg" disabled={loading} className="w-full">
            {loading ? "Signing In..." : "Sign In"}
          </Button>
        </form>

        <p className="text-center text-xs text-[#6e655a]">
          New to Al Aisha Jewellers?{" "}
          <Link href="/register" className="text-[#866424] font-semibold underline">
            Create an Account
          </Link>
        </p>
      </Card>
    </div>
  );
}
