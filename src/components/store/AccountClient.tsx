"use client";

import React, { useState } from "react";
import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FileDown, LogOut, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label, Card, Badge } from "@/components/ui/primitives";
import { formatPKR, PAKISTAN_PROVINCES } from "@/lib/utils";
import { useToast } from "@/components/providers";

interface AccountClientProps {
  user: { name: string; email: string; phone: string | null };
  orders: {
    id: string;
    orderNumber: string;
    status: string;
    paymentStatus: string;
    totalAmount: number;
    createdAt: string;
    items: { id: string; productName: string; sizeValue: string | null; quantity: number }[];
  }[];
  addresses: {
    id: string;
    label: string;
    fullName: string;
    phone: string;
    province: string;
    city: string;
    streetAddress: string;
  }[];
}

export function AccountClient({
  user,
  orders,
  addresses: initialAddresses,
}: AccountClientProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [addresses, setAddresses] = useState(initialAddresses);
  const [label, setLabel] = useState("Home");
  const [fullName, setFullName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone || "");
  const [province, setProvince] = useState("Punjab");
  const [city, setCity] = useState("");
  const [streetAddress, setStreetAddress] = useState("");
  const [saving, setSaving] = useState(false);

  async function addAddress(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const res = await fetch("/api/store/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ label, fullName, phone, province, city, streetAddress }),
    });
    const data = await res.json();
    setSaving(false);
    if (res.ok) {
      setAddresses((prev) => [...prev, data.address]);
      setCity("");
      setStreetAddress("");
      toast({ title: "Address saved" });
      router.refresh();
    } else {
      toast({ title: data.error || "Could not save address", variant: "error" });
    }
  }

  async function removeAddress(id: string) {
    await fetch(`/api/store/addresses?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    setAddresses((prev) => prev.filter((a) => a.id !== id));
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e5dac4] pb-5">
        <div>
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#9e7b38]">
            Client Profile
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl mt-1">
            Welcome, {user.name}
          </h1>
          <p className="text-xs text-[#6e655a] mt-1">{user.email}</p>
        </div>
        <Button variant="outline" onClick={() => signOut({ callbackUrl: "/" })}>
          <LogOut className="w-4 h-4" /> Sign Out
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <h2 className="font-serif text-2xl">Order History ({orders.length})</h2>
          {orders.length === 0 ? (
            <Card className="p-8 text-center space-y-3">
              <p className="text-sm text-[#6e655a]">You haven&apos;t placed any orders yet.</p>
              <Link href="/shop">
                <Button variant="gold">Browse Jewellery</Button>
              </Link>
            </Card>
          ) : (
            orders.map((o) => (
              <Card key={o.id} className="p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-serif text-xl font-semibold">{o.orderNumber}</p>
                    <p className="text-xs text-[#6e655a]">
                      {new Date(o.createdAt).toLocaleDateString("en-PK")}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="gold">{o.status}</Badge>
                    <Badge variant="outline">{o.paymentStatus}</Badge>
                    <a href={`/api/orders/${encodeURIComponent(o.orderNumber)}/invoice`}>
                      <Button size="sm" variant="outline">
                        <FileDown className="w-3.5 h-3.5" /> Invoice
                      </Button>
                    </a>
                  </div>
                </div>
                <div className="text-xs text-[#4b433a] space-y-1">
                  {o.items.map((i) => (
                    <p key={i.id}>
                      {i.productName}
                      {i.sizeValue ? ` (Size ${i.sizeValue})` : ""} × {i.quantity}
                    </p>
                  ))}
                </div>
                <p className="text-sm font-semibold text-right">
                  Total: {formatPKR(o.totalAmount)}
                </p>
              </Card>
            ))
          )}
        </div>

        <div className="space-y-6">
          <h2 className="font-serif text-2xl">Saved Addresses</h2>
          <div className="space-y-3">
            {addresses.map((a) => (
              <Card key={a.id} className="p-4 flex justify-between gap-2 text-sm">
                <div>
                  <Badge variant="gold">{a.label}</Badge>
                  <p className="font-semibold mt-1">{a.fullName}</p>
                  <p className="text-xs text-[#6e655a]">{a.phone}</p>
                  <p className="text-xs mt-1">
                    {a.streetAddress}, {a.city}, {a.province}
                  </p>
                </div>
                <button
                  onClick={() => removeAddress(a.id)}
                  className="text-[#8b8175] hover:text-red-700 h-fit cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </Card>
            ))}
          </div>

          <Card className="p-5">
            <h3 className="font-serif text-lg mb-3">Add New Address</h3>
            <form onSubmit={addAddress} className="space-y-3">
              <div>
                <Label>Label</Label>
                <Input value={label} onChange={(e) => setLabel(e.target.value)} />
              </div>
              <div>
                <Label>Full Name</Label>
                <Input required value={fullName} onChange={(e) => setFullName(e.target.value)} />
              </div>
              <div>
                <Label>Phone</Label>
                <Input required value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
              <div>
                <Label>Province</Label>
                <select
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                  className="w-full h-10 rounded-sm border border-[#d8cbb2] bg-white px-3 text-sm"
                >
                  {PAKISTAN_PROVINCES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label>City</Label>
                <Input required value={city} onChange={(e) => setCity(e.target.value)} />
              </div>
              <div>
                <Label>Street Address</Label>
                <Input
                  required
                  value={streetAddress}
                  onChange={(e) => setStreetAddress(e.target.value)}
                />
              </div>
              <Button type="submit" variant="gold" disabled={saving} className="w-full">
                <Plus className="w-4 h-4" /> Save Address
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
