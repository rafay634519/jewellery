"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  Upload,
  Plus,
  X,
  GripVertical,
  ArrowUp,
  ArrowDown,
  Sparkles,
  Save,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label, Card, Badge } from "@/components/ui/primitives";
import { useToast } from "@/components/providers";
import { gramsToTola, tolaToGrams, parseSizeTokens, slugify } from "@/lib/utils";

export interface CategoryOption {
  id: string;
  name: string;
  slug: string;
  requiresSizes: boolean;
  sizeLabel: string;
  sizeOptionsHint: string | null;
}

export interface ProductFormInitialData {
  id?: string;
  name: string;
  slug: string;
  description: string;
  price: number | "";
  salePrice: number | "";
  sku: string;
  weightGrams: number | "";
  weightTola: number | "";
  purity: string;
  stockQuantity: number | "";
  lowStockThreshold: number | "";
  isAvailable: boolean;
  isNewArrival: boolean;
  isBestSeller: boolean;
  isFeatured: boolean;
  tags: string[];
  categoryId: string;
  seoTitle: string;
  seoDescription: string;
  images: { url: string; altText: string }[];
  sizes: { sizeValue: string; stockQuantity: number | null }[];
}

const PURITY_PRESETS = [
  "22K Gold",
  "21K Gold",
  "18K Gold",
  "18K Rose Gold",
  "925 Sterling Silver",
  "Polki / Kundan",
];

const RING_SIZE_PRESETS = ["5", "6", "7", "8", "9", "10", "11"];

export function ProductForm({
  categories,
  initialData,
}: {
  categories: CategoryOption[];
  initialData?: ProductFormInitialData;
}) {
  const router = useRouter();
  const { toast } = useToast();

  const defaultCategoryId = initialData?.categoryId || categories[0]?.id || "";
  const [name, setName] = useState(initialData?.name || "");
  const [slug, setSlug] = useState(initialData?.slug || "");
  const [slugTouched, setSlugTouched] = useState(Boolean(initialData?.slug));
  const [description, setDescription] = useState(initialData?.description || "");
  const [price, setPrice] = useState<string>(
    initialData?.price !== undefined && initialData?.price !== "" ? String(initialData.price) : ""
  );
  const [salePrice, setSalePrice] = useState<string>(
    initialData?.salePrice ? String(initialData.salePrice) : ""
  );
  const [sku, setSku] = useState(initialData?.sku || "");
  const [weightGrams, setWeightGrams] = useState<string>(
    initialData?.weightGrams ? String(initialData.weightGrams) : ""
  );
  const [weightTola, setWeightTola] = useState<string>(
    initialData?.weightTola ? String(initialData.weightTola) : ""
  );
  const [purity, setPurity] = useState(initialData?.purity || "22K Gold");
  const [stockQuantity, setStockQuantity] = useState<string>(
    initialData?.stockQuantity !== undefined && initialData?.stockQuantity !== ""
      ? String(initialData.stockQuantity)
      : "10"
  );
  const [lowStockThreshold, setLowStockThreshold] = useState<string>(
    initialData?.lowStockThreshold !== undefined && initialData?.lowStockThreshold !== ""
      ? String(initialData.lowStockThreshold)
      : "3"
  );
  const [isAvailable, setIsAvailable] = useState(initialData?.isAvailable ?? true);
  const [isNewArrival, setIsNewArrival] = useState(initialData?.isNewArrival ?? false);
  const [isBestSeller, setIsBestSeller] = useState(initialData?.isBestSeller ?? false);
  const [isFeatured, setIsFeatured] = useState(initialData?.isFeatured ?? false);
  const [categoryId, setCategoryId] = useState(defaultCategoryId);
  const [tagsInput, setTagsInput] = useState((initialData?.tags || []).join(", "));
  const [seoTitle, setSeoTitle] = useState(initialData?.seoTitle || "");
  const [seoDescription, setSeoDescription] = useState(initialData?.seoDescription || "");

  const [images, setImages] = useState<{ url: string; altText: string }[]>(
    initialData?.images || []
  );
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  // Dynamic sizes state
  const [sizes, setSizes] = useState<{ sizeValue: string; stockQuantity: number | null }[]>(
    initialData?.sizes || []
  );
  const [sizeInput, setSizeInput] = useState("");
  const [saving, setSaving] = useState(false);

  const selectedCategory = categories.find((c) => c.id === categoryId);
  const showSizesBox = Boolean(selectedCategory?.requiresSizes);

  function handleNameChange(val: string) {
    setName(val);
    if (!slugTouched) {
      setSlug(slugify(val));
    }
  }

  function handleGramsChange(val: string) {
    setWeightGrams(val);
    const num = Number(val);
    if (Number.isFinite(num) && num > 0) {
      setWeightTola(String(gramsToTola(num)));
    } else if (!val) {
      setWeightTola("");
    }
  }

  function handleTolaChange(val: string) {
    setWeightTola(val);
    const num = Number(val);
    if (Number.isFinite(num) && num > 0) {
      setWeightGrams(String(tolaToGrams(num)));
    } else if (!val) {
      setWeightGrams("");
    }
  }

  function addSizesFromInput(raw: string) {
    const tokens = parseSizeTokens(raw);
    if (tokens.length === 0) return;

    setSizes((prev) => {
      const existing = new Set(prev.map((s) => s.sizeValue));
      const additions = tokens
        .filter((t) => !existing.has(t))
        .map((t) => ({ sizeValue: t, stockQuantity: null }));
      return [...prev, ...additions];
    });
    setSizeInput("");
  }

  function removeSize(sizeValue: string) {
    setSizes((prev) => prev.filter((s) => s.sizeValue !== sizeValue));
  }

  function updateSizeStock(sizeValue: string, val: string) {
    const parsed = val === "" ? null : Math.max(0, Math.floor(Number(val)));
    setSizes((prev) =>
      prev.map((s) =>
        s.sizeValue === sizeValue
          ? { ...s, stockQuantity: Number.isNaN(parsed as number) ? null : parsed }
          : s
      )
    );
  }

  async function handleFileUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploadingImage(true);
    try {
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("folder", "products");
        const res = await fetch("/api/admin/upload", {
          method: "POST",
          body: fd,
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Upload failed");
        }
        setImages((prev) => [...prev, { url: data.url, altText: name || "Product photo" }]);
      }
      toast({ title: "Image uploaded successfully" });
    } catch (err) {
      toast({
        title: "Upload failed",
        description:
          err instanceof Error
            ? err.message
            : "Check BLOB_READ_WRITE_TOKEN or paste an image URL below.",
        variant: "error",
      });
    } finally {
      setUploadingImage(false);
    }
  }

  function addImageByUrl() {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    setImages((prev) => [...prev, { url: trimmed, altText: name || "Jewellery piece" }]);
    setImageUrlInput("");
  }

  function moveImage(fromIdx: number, toIdx: number) {
    if (toIdx < 0 || toIdx >= images.length) return;
    setImages((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (showSizesBox && sizes.length === 0) {
      toast({
        title: `${selectedCategory?.sizeLabel || "Size"} required`,
        description: `Please add at least one size (e.g. 6, 7, 8, 9) for ${selectedCategory?.name}.`,
        variant: "error",
      });
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name,
        slug: slug || slugify(name),
        description,
        price: Number(price),
        salePrice: salePrice ? Number(salePrice) : null,
        sku,
        weightGrams: weightGrams ? Number(weightGrams) : null,
        weightTola: weightTola ? Number(weightTola) : null,
        purity,
        stockQuantity: Number(stockQuantity || 0),
        lowStockThreshold: Number(lowStockThreshold || 3),
        isAvailable,
        isNewArrival,
        isBestSeller,
        isFeatured,
        categoryId,
        tags: tagsInput
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        seoTitle: seoTitle || null,
        seoDescription: seoDescription || null,
        images: images.map((img, idx) => ({
          url: img.url,
          altText: img.altText || name,
          sortOrder: idx,
        })),
        sizes: showSizesBox
          ? sizes.map((s, idx) => ({
              sizeValue: s.sizeValue,
              stockQuantity: s.stockQuantity,
              sortOrder: idx,
            }))
          : [],
      };

      const endpoint = initialData?.id
        ? `/api/admin/products/${initialData.id}`
        : "/api/admin/products";
      const method = initialData?.id ? "PUT" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save product");
      }

      toast({
        title: initialData?.id ? "Product updated" : "Product created",
        description: `${data.product.name} (${data.product.sku}) saved.`,
      });
      router.push("/admin/products");
      router.refresh();
    } catch (err) {
      toast({
        title: "Save failed",
        description: err instanceof Error ? err.message : "Could not save product",
        variant: "error",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Column */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6 space-y-4">
            <h2 className="font-serif text-xl border-b border-[#efe7d8] pb-2">
              Basic Details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <Label>Product Name *</Label>
                <Input
                  required
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="e.g. Shahi Polki Solitaire Ring"
                />
              </div>

              <div>
                <Label>URL Slug</Label>
                <Input
                  value={slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setSlug(e.target.value);
                  }}
                  placeholder="shahi-polki-solitaire-ring"
                />
              </div>

              <div>
                <Label>SKU *</Label>
                <Input
                  required
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  placeholder="AAJ-RNG-105"
                />
              </div>
            </div>

            <div>
              <Label>Description *</Label>
              <Textarea
                required
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe craftsmanship, stone setting, hallmarking, and occasion..."
              />
            </div>
          </Card>

          {/* Dynamic Category & Ring Sizes */}
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#efe7d8] pb-2">
              <h2 className="font-serif text-xl">Category &amp; Dynamic Sizing</h2>
              {selectedCategory && (
                <Badge variant={showSizesBox ? "gold" : "outline"}>
                  {showSizesBox
                    ? `${selectedCategory.sizeLabel} Enabled`
                    : "No Sizes Required"}
                </Badge>
              )}
            </div>

            <div>
              <Label>Category *</Label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="flex h-10 w-full rounded-sm border border-[#d8cbb2] bg-white px-3 py-2 text-sm text-[#141210] focus:outline-none focus:ring-1 focus:ring-[#c6a15b]"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} {c.requiresSizes ? `(Requires ${c.sizeLabel})` : ""}
                  </option>
                ))}
              </select>
            </div>

            {/* DYNAMIC RING SIZE FIELD — appears instantly when category.requiresSizes is true */}
            {showSizesBox && (
              <div className="p-4 rounded-sm border-2 border-[#c6a15b]/60 bg-[#fcf8f0] space-y-4 transition-all">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-[#141210] flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-[#c6a15b]" />
                      {selectedCategory?.sizeLabel || "Ring Sizes"} *
                    </p>
                    <p className="text-xs text-[#6e655a]">
                      Type sizes as digits separated by commas (e.g. 6, 7, 8, 9) and press Add or Enter.
                    </p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Input
                    value={sizeInput}
                    onChange={(e) => setSizeInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === ",") {
                        e.preventDefault();
                        addSizesFromInput(sizeInput);
                      }
                    }}
                    placeholder={selectedCategory?.sizeOptionsHint || "e.g. 6, 7, 8, 9"}
                  />
                  <Button
                    type="button"
                    variant="gold"
                    onClick={() => addSizesFromInput(sizeInput)}
                  >
                    <Plus className="w-4 h-4" />
                    Add
                  </Button>
                </div>

                {/* Quick presets for Rings */}
                {selectedCategory?.slug === "rings" && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] uppercase tracking-wider text-[#6e655a] mr-1">
                      Quick Presets:
                    </span>
                    {RING_SIZE_PRESETS.map((preset) => {
                      const already = sizes.some((s) => s.sizeValue === preset);
                      return (
                        <button
                          key={preset}
                          type="button"
                          disabled={already}
                          onClick={() => addSizesFromInput(preset)}
                          className={`px-2.5 py-1 text-xs rounded-sm border cursor-pointer ${
                            already
                              ? "bg-[#e9dec8] text-[#7a6f61] border-[#d8cbb2] cursor-default"
                              : "bg-white hover:bg-[#0d0c0b] hover:text-white border-[#d8cbb2]"
                          }`}
                        >
                          Size {preset}
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => addSizesFromInput("6,7,8,9")}
                      className="px-2.5 py-1 text-xs rounded-sm bg-[#0d0c0b] text-[#faf7f2] hover:bg-[#2a2520] cursor-pointer ml-1"
                    >
                      + Add 6,7,8,9
                    </button>
                  </div>
                )}

                {/* Editable Size Chips with optional per-size stock */}
                {sizes.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                    {sizes.map((s) => (
                      <div
                        key={s.sizeValue}
                        className="flex items-center justify-between gap-2 bg-white border border-[#d8cbb2] rounded-sm px-3 py-2 shadow-xs"
                      >
                        <span className="text-sm font-semibold text-[#141210]">
                          Size {s.sizeValue}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            min={0}
                            placeholder="Qty"
                            title="Optional stock for this size"
                            value={s.stockQuantity ?? ""}
                            onChange={(e) => updateSizeStock(s.sizeValue, e.target.value)}
                            className="w-16 h-7 px-2 text-xs border border-[#e5dac4] rounded-sm focus:outline-none focus:border-[#c6a15b]"
                          />
                          <button
                            type="button"
                            onClick={() => removeSize(s.sizeValue)}
                            className="text-[#8b8175] hover:text-red-700 cursor-pointer"
                            aria-label={`Remove size ${s.sizeValue}`}
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 px-3 py-2 rounded-sm">
                    No sizes added yet. Customers will be required to select one of these sizes on the product page.
                  </p>
                )}
              </div>
            )}
          </Card>

          {/* Pricing, Weight & Purity */}
          <Card className="p-6 space-y-4">
            <h2 className="font-serif text-xl border-b border-[#efe7d8] pb-2">
              Pricing, Purity &amp; Weight
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label>Regular Price (PKR) *</Label>
                <Input
                  type="number"
                  required
                  min={1}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="145000"
                />
              </div>
              <div>
                <Label>Sale Price (PKR, Optional)</Label>
                <Input
                  type="number"
                  min={0}
                  value={salePrice}
                  onChange={(e) => setSalePrice(e.target.value)}
                  placeholder="132000"
                />
              </div>

              <div>
                <Label>Weight (Grams)</Label>
                <Input
                  type="number"
                  step="0.01"
                  min={0}
                  value={weightGrams}
                  onChange={(e) => handleGramsChange(e.target.value)}
                  placeholder="5.83"
                />
              </div>

              <div>
                <Label>Weight (Tola — auto-synced)</Label>
                <Input
                  type="number"
                  step="0.001"
                  min={0}
                  value={weightTola}
                  onChange={(e) => handleTolaChange(e.target.value)}
                  placeholder="0.500"
                />
              </div>

              <div className="sm:col-span-2">
                <Label>Purity / Karat</Label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {PURITY_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setPurity(preset)}
                      className={`px-2.5 py-1 text-xs rounded-sm border cursor-pointer ${
                        purity === preset
                          ? "bg-[#0d0c0b] text-[#faf7f2] border-[#0d0c0b]"
                          : "bg-white text-[#4b433a] border-[#d8cbb2]"
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
                <Input
                  value={purity}
                  onChange={(e) => setPurity(e.target.value)}
                  placeholder="22K Gold"
                />
              </div>
            </div>
          </Card>

          {/* Product Gallery (Upload + Drag to Reorder) */}
          <Card className="p-6 space-y-4">
            <h2 className="font-serif text-xl border-b border-[#efe7d8] pb-2">
              Product Images (Drag to Reorder)
            </h2>

            <div className="flex flex-col sm:flex-row gap-3">
              <label className="flex-1 flex items-center justify-center gap-2 border-2 border-dashed border-[#d8cbb2] rounded-sm p-4 text-sm text-[#6e655a] hover:border-[#c6a15b] hover:bg-[#fcf9f3] cursor-pointer">
                <Upload className="w-4 h-4 text-[#c6a15b]" />
                <span>
                  {uploadingImage ? "Uploading..." : "Upload Image(s) to Cloud Storage"}
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  multiple
                  disabled={uploadingImage}
                  onChange={(e) => handleFileUpload(e.target.files)}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex gap-2">
              <Input
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                placeholder="Or paste external image URL (https://...)"
              />
              <Button type="button" variant="outline" onClick={addImageByUrl}>
                Add URL
              </Button>
            </div>

            {images.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-2">
                {images.map((img, idx) => (
                  <div
                    key={`${img.url}-${idx}`}
                    draggable
                    onDragStart={() => setDragIndex(idx)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (dragIndex !== null && dragIndex !== idx) {
                        moveImage(dragIndex, idx);
                      }
                      setDragIndex(null);
                    }}
                    className="border border-[#e5dac4] rounded-sm p-2 bg-[#faf7f2] space-y-2 cursor-move"
                  >
                    <div className="relative aspect-square rounded-sm overflow-hidden bg-white">
                      <Image
                        src={img.url}
                        alt={img.altText || "Product image"}
                        fill
                        sizes="200px"
                        className="object-cover"
                      />
                      {idx === 0 && (
                        <span className="absolute top-1.5 left-1.5 bg-[#0d0c0b]/85 text-[#c6a15b] text-[10px] px-2 py-0.5 rounded-sm uppercase tracking-wider">
                          Primary
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between text-xs text-[#6e655a]">
                      <span className="inline-flex items-center gap-1">
                        <GripVertical className="w-3.5 h-3.5" /> #{idx + 1}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveImage(idx, idx - 1)}
                          disabled={idx === 0}
                          className="p-1 hover:text-black disabled:opacity-30 cursor-pointer"
                          title="Move left"
                        >
                          <ArrowUp className="w-3.5 h-3.5 -rotate-90" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveImage(idx, idx + 1)}
                          disabled={idx === images.length - 1}
                          className="p-1 hover:text-black disabled:opacity-30 cursor-pointer"
                          title="Move right"
                        >
                          <ArrowDown className="w-3.5 h-3.5 -rotate-90" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setImages((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="p-1 text-red-700 hover:text-red-900 cursor-pointer"
                          title="Remove image"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">
          <Card className="p-6 space-y-4">
            <h2 className="font-serif text-xl border-b border-[#efe7d8] pb-2">
              Inventory &amp; Merchandising
            </h2>

            <div>
              <Label>Total Stock Quantity *</Label>
              <Input
                type="number"
                min={0}
                required
                value={stockQuantity}
                onChange={(e) => setStockQuantity(e.target.value)}
              />
            </div>

            <div>
              <Label>Low Stock Alert Threshold</Label>
              <Input
                type="number"
                min={0}
                value={lowStockThreshold}
                onChange={(e) => setLowStockThreshold(e.target.value)}
              />
            </div>

            <div className="space-y-2.5 pt-2">
              <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={isAvailable}
                  onChange={(e) => setIsAvailable(e.target.checked)}
                  className="accent-[#0d0c0b] w-4 h-4"
                />
                Available for Purchase
              </label>
              <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={isNewArrival}
                  onChange={(e) => setIsNewArrival(e.target.checked)}
                  className="accent-[#0d0c0b] w-4 h-4"
                />
                Mark as New Arrival
              </label>
              <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={isBestSeller}
                  onChange={(e) => setIsBestSeller(e.target.checked)}
                  className="accent-[#0d0c0b] w-4 h-4"
                />
                Mark as Best Seller
              </label>
              <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="accent-[#0d0c0b] w-4 h-4"
                />
                Featured Collection
              </label>
            </div>

            <div>
              <Label>Tags (comma separated)</Label>
              <Input
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="bridal, 22k gold, polki"
              />
            </div>
          </Card>

          <Card className="p-6 space-y-4">
            <h2 className="font-serif text-xl border-b border-[#efe7d8] pb-2">
              SEO Metadata
            </h2>
            <div>
              <Label>SEO Title</Label>
              <Input
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                placeholder="Defaults to Product Name | Al Aisha Jewellers"
              />
            </div>
            <div>
              <Label>SEO Meta Description</Label>
              <Textarea
                rows={3}
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                placeholder="Concise summary for Google search results..."
              />
            </div>
          </Card>

          <Button
            type="submit"
            variant="gold"
            size="lg"
            disabled={saving}
            className="w-full"
          >
            <Save className="w-4 h-4" />
            {saving
              ? "Saving..."
              : initialData?.id
                ? "Update Product"
                : "Publish Product"}
          </Button>
        </div>
      </div>
    </form>
  );
}
