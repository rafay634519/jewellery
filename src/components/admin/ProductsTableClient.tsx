"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Plus,
  Download,
  Upload,
  Search,
  Pencil,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge, Card } from "@/components/ui/primitives";
import { Textarea } from "@/components/ui/textarea";
import { formatPKR } from "@/lib/utils";
import { useToast } from "@/components/providers";

interface ProductRow {
  id: string;
  name: string;
  slug: string;
  sku: string;
  price: number;
  salePrice: number | null;
  stockQuantity: number;
  lowStockThreshold: number;
  isAvailable: boolean;
  isNewArrival: boolean;
  isBestSeller: boolean;
  category: { name: string; requiresSizes: boolean };
  images: { url: string }[];
  sizes: { sizeValue: string }[];
}

export function ProductsTableClient({
  initialProducts,
}: {
  initialProducts: ProductRow[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [products, setProducts] = useState(initialProducts);
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [csvModalOpen, setCsvModalOpen] = useState(false);
  const [csvText, setCsvText] = useState("");
  const [importing, setImporting] = useState(false);

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase()) ||
      p.category.name.toLowerCase().includes(search.toLowerCase())
  );

  function toggleSelect(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function toggleAll() {
    if (selectedIds.length === filtered.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filtered.map((p) => p.id));
    }
  }

  async function runBulkAction(action: string) {
    if (selectedIds.length === 0) return;
    if (action === "delete" && !confirm(`Delete ${selectedIds.length} product(s)?`)) {
      return;
    }

    const res = await fetch("/api/admin/products/bulk", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: selectedIds, action }),
    });

    if (res.ok) {
      toast({ title: "Bulk action applied" });
      setSelectedIds([]);
      router.refresh();
      const listRes = await fetch("/api/admin/products");
      const listData = await listRes.json();
      if (listData.products) setProducts(listData.products);
    } else {
      toast({ title: "Bulk action failed", variant: "error" });
    }
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Delete "${name}"?`)) return;
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      toast({ title: "Product deleted" });
    } else {
      toast({ title: "Delete failed", variant: "error" });
    }
  }

  async function handleCsvImport() {
    setImporting(true);
    try {
      const res = await fetch("/api/admin/products/csv", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ csv: csvText }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Import failed");
      toast({
        title: `Imported ${data.imported} product(s)`,
        description:
          data.errors?.length > 0 ? `${data.errors.length} row(s) skipped.` : undefined,
      });
      setCsvModalOpen(false);
      setCsvText("");
      const listRes = await fetch("/api/admin/products");
      const listData = await listRes.json();
      if (listData.products) setProducts(listData.products);
    } catch (err) {
      toast({
        title: "CSV import failed",
        description: err instanceof Error ? err.message : "Check CSV format",
        variant: "error",
      });
    } finally {
      setImporting(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-[#8b8175] absolute left-3 top-3" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, SKU, category..."
            className="pl-9"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <a href="/api/admin/products/csv">
            <Button type="button" variant="outline">
              <Download className="w-4 h-4" />
              Export CSV
            </Button>
          </a>
          <Button
            type="button"
            variant="outline"
            onClick={() => setCsvModalOpen((v) => !v)}
          >
            <Upload className="w-4 h-4" />
            Import CSV
          </Button>
          <Link href="/admin/products/new">
            <Button variant="gold">
              <Plus className="w-4 h-4" />
              Add Product
            </Button>
          </Link>
        </div>
      </div>

      {csvModalOpen && (
        <Card className="p-5 space-y-3 bg-[#fcf9f3] border-[#c6a15b]">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-lg">Bulk Import Products via CSV</h3>
            <button
              onClick={() => setCsvModalOpen(false)}
              className="text-xs underline cursor-pointer"
            >
              Close
            </button>
          </div>
          <p className="text-xs text-[#6e655a]">
            Header columns: <code>sku,name,categorySlug,price,salePrice,weightGrams,purity,stockQuantity,isAvailable,isNewArrival,isBestSeller,isFeatured,sizes,tags,imageUrls,description</code>. Separate multiple sizes with <code>|</code> (e.g. <code>6|7|8|9</code>).
          </p>
          <input
            type="file"
            accept=".csv,text/csv"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (file) {
                setCsvText(await file.text());
              }
            }}
            className="text-xs"
          />
          <Textarea
            rows={5}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            placeholder="Paste CSV content here..."
          />
          <Button
            type="button"
            variant="gold"
            disabled={importing}
            onClick={handleCsvImport}
          >
            {importing ? "Importing..." : "Run CSV Import"}
          </Button>
        </Card>
      )}

      {selectedIds.length > 0 && (
        <Card className="p-3 bg-[#0d0c0b] text-[#faf7f2] flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium">
            {selectedIds.length} selected
          </span>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="gold" onClick={() => runBulkAction("activate")}>
              Set Available
            </Button>
            <Button size="sm" variant="secondary" onClick={() => runBulkAction("deactivate")}>
              Set Unavailable
            </Button>
            <Button size="sm" variant="secondary" onClick={() => runBulkAction("mark_new")}>
              + New Arrival
            </Button>
            <Button size="sm" variant="secondary" onClick={() => runBulkAction("mark_bestseller")}>
              + Best Seller
            </Button>
            <Button size="sm" variant="destructive" onClick={() => runBulkAction("delete")}>
              Delete
            </Button>
          </div>
        </Card>
      )}

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#f6f1e7] text-[#4b433a] text-xs uppercase tracking-wider border-b border-[#e5dac4]">
              <tr>
                <th className="p-3 text-left w-10">
                  <input
                    type="checkbox"
                    checked={filtered.length > 0 && selectedIds.length === filtered.length}
                    onChange={toggleAll}
                  />
                </th>
                <th className="p-3 text-left">Product</th>
                <th className="p-3 text-left">Category &amp; Sizes</th>
                <th className="p-3 text-left">Price</th>
                <th className="p-3 text-left">Stock</th>
                <th className="p-3 text-left">Flags</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#efe7d8]">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-[#fcfaf5]">
                  <td className="p-3">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(p.id)}
                      onChange={() => toggleSelect(p.id)}
                    />
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <div className="relative w-12 h-12 rounded-sm overflow-hidden bg-[#f2eadc] shrink-0">
                        {p.images[0]?.url && (
                          <Image
                            src={p.images[0].url}
                            alt={p.name}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-[#141210]">{p.name}</p>
                        <p className="text-xs text-[#6e655a]">{p.sku}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-3">
                    <p className="text-xs font-medium">{p.category.name}</p>
                    {p.sizes.length > 0 && (
                      <p className="text-[11px] text-[#866424]">
                        Sizes: {p.sizes.map((s) => s.sizeValue).join(", ")}
                      </p>
                    )}
                  </td>
                  <td className="p-3 whitespace-nowrap">
                    {p.salePrice ? (
                      <div>
                        <span className="font-semibold text-[#141210]">
                          {formatPKR(p.salePrice)}
                        </span>
                        <span className="block text-xs line-through text-[#8b8175]">
                          {formatPKR(p.price)}
                        </span>
                      </div>
                    ) : (
                      <span className="font-semibold">{formatPKR(p.price)}</span>
                    )}
                  </td>
                  <td className="p-3">
                    <Badge
                      variant={
                        p.stockQuantity <= 0
                          ? "danger"
                          : p.stockQuantity <= p.lowStockThreshold
                            ? "warning"
                            : "success"
                      }
                    >
                      {p.stockQuantity} in stock
                    </Badge>
                  </td>
                  <td className="p-3">
                    <div className="flex flex-wrap gap-1">
                      {!p.isAvailable && <Badge variant="danger">Hidden</Badge>}
                      {p.isNewArrival && <Badge variant="gold">New</Badge>}
                      {p.isBestSeller && <Badge variant="outline">Best</Badge>}
                    </div>
                  </td>
                  <td className="p-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <Link href={`/admin/products/${p.id}`}>
                        <Button size="icon" variant="ghost" title="Edit">
                          <Pencil className="w-4 h-4" />
                        </Button>
                      </Link>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => handleDelete(p.id, p.name)}
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4 text-red-700" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-[#6e655a]">
                    No products match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
