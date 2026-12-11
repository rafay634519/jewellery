"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Heart,
  ShoppingBag,
  ShieldCheck,
  Truck,
  Star,
  Share2,
  ZoomIn,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge, Label } from "@/components/ui/primitives";
import { useCart } from "./CartContext";
import { useToast } from "@/components/providers";
import { formatPKR, calculateDiscountPercent } from "@/lib/utils";

interface ProductDetailProps {
  product: {
    id: string;
    name: string;
    slug: string;
    description: string;
    price: number;
    salePrice: number | null;
    sku: string;
    weightGrams: number | null;
    weightTola: number | null;
    purity: string | null;
    stockQuantity: number;
    tags: string[];
    category: {
      name: string;
      slug: string;
      requiresSizes: boolean;
      sizeLabel: string;
    };
    images: { id: string; url: string; altText: string | null }[];
    sizes: { id: string; sizeValue: string; stockQuantity: number | null }[];
    reviews: {
      id: string;
      authorName: string;
      rating: number;
      title: string | null;
      comment: string;
      isVerifiedPurchase: boolean;
      createdAt: string;
    }[];
  };
  whatsappNumber: string;
}

export function ProductDetailClient({
  product,
  whatsappNumber,
}: ProductDetailProps) {
  const router = useRouter();
  const { toast } = useToast();
  const { addToCart, wishlistIds, toggleWishlist } = useCart();

  const [activeImage, setActiveImage] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [sizeError, setSizeError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  // Review form
  const [revName, setRevName] = useState("");
  const [revEmail, setRevEmail] = useState("");
  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState("");
  const [revComment, setRevComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const requiresSizeSelection =
    product.category.requiresSizes && product.sizes.length > 0;
  const isWished = wishlistIds.includes(product.id);
  const discount = calculateDiscountPercent(product.price, product.salePrice);
  const currentImg = product.images[activeImage]?.url || product.images[0]?.url;

  function validateSize(): boolean {
    if (requiresSizeSelection && !selectedSize) {
      setSizeError(`Please select a ${product.category.sizeLabel} before continuing.`);
      return false;
    }
    setSizeError(null);
    return true;
  }

  async function handleAddToCart() {
    if (!validateSize()) return;
    setAdding(true);
    await addToCart({
      productId: product.id,
      sizeValue: selectedSize,
      quantity,
      openDrawer: true,
    });
    setAdding(false);
  }

  async function handleBuyNow() {
    if (!validateSize()) return;
    setAdding(true);
    const ok = await addToCart({
      productId: product.id,
      sizeValue: selectedSize,
      quantity,
      openDrawer: false,
    });
    setAdding(false);
    if (ok) {
      router.push("/checkout");
    }
  }

  async function handleReviewSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      const res = await fetch("/api/store/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          authorName: revName,
          authorEmail: revEmail,
          rating: revRating,
          title: revTitle,
          comment: revComment,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to submit review");
      toast({
        title: "Review submitted",
        description: "Thank you! Your review will appear once approved.",
      });
      setRevName("");
      setRevEmail("");
      setRevTitle("");
      setRevComment("");
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Failed",
        variant: "error",
      });
    } finally {
      setSubmittingReview(false);
    }
  }

  const shareText = `Check out ${product.name} at Al Aisha Jewellers (${formatPKR(
    product.salePrice || product.price
  )})`;
  const whatsappShareUrl = `https://wa.me/${whatsappNumber.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
    `Assalam-o-Alaikum! I am interested in "${product.name}" (SKU: ${product.sku})${
      selectedSize ? ` in size ${selectedSize}` : ""
    }.`
  )}`;

  return (
    <div className="space-y-16">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14">
        {/* Image Gallery with Interactive Zoom */}
        <div className="space-y-4">
          <div
            onClick={() => setZoomed((z) => !z)}
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              setZoomPos({
                x: ((e.clientX - rect.left) / rect.width) * 100,
                y: ((e.clientY - rect.top) / rect.height) * 100,
              });
            }}
            onMouseLeave={() => setZoomed(false)}
            className="relative aspect-square rounded-sm overflow-hidden bg-white border border-[#e5dac4] cursor-zoom-in"
          >
            {currentImg ? (
              <Image
                src={currentImg}
                alt={product.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                style={
                  zoomed
                    ? {
                        transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                        transform: "scale(1.85)",
                      }
                    : undefined
                }
                className="object-cover transition-transform duration-200"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-sm text-[#8b8175]">
                No Image Available
              </div>
            )}
            <span className="absolute bottom-3 right-3 bg-[#0d0c0b]/75 text-[#faf7f2] text-[11px] px-2.5 py-1 rounded-sm inline-flex items-center gap-1 pointer-events-none">
              <ZoomIn className="w-3.5 h-3.5 text-[#c6a15b]" />
              {zoomed ? "Click to reset" : "Click to zoom"}
            </span>
          </div>

          {product.images.length > 1 && (
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
              {product.images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActiveImage(idx)}
                  className={`relative aspect-square rounded-sm overflow-hidden border-2 cursor-pointer ${
                    idx === activeImage ? "border-[#c6a15b]" : "border-[#e5dac4]"
                  }`}
                >
                  <Image
                    src={img.url}
                    alt={img.altText || product.name}
                    fill
                    sizes="120px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-widest text-[#866424]">
              <Link href={`/${product.category.slug}`} className="hover:underline">
                {product.category.name}
              </Link>
              <span>·</span>
              <span>SKU: {product.sku}</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#141210] mt-2">
              {product.name}
            </h1>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3 pb-4 border-b border-[#e5dac4]">
            {product.salePrice ? (
              <>
                <span className="font-serif text-3xl font-semibold text-[#141210]">
                  {formatPKR(product.salePrice)}
                </span>
                <span className="text-base line-through text-[#8b8175]">
                  {formatPKR(product.price)}
                </span>
                <Badge variant="gold">Save {discount}%</Badge>
              </>
            ) : (
              <span className="font-serif text-3xl font-semibold text-[#141210]">
                {formatPKR(product.price)}
              </span>
            )}
          </div>

          {/* Specs Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-[#f6f1e7] border border-[#e5dac4] p-4 rounded-sm text-xs">
            <div>
              <span className="text-[#6e655a] block">Purity</span>
              <span className="font-semibold text-[#141210]">
                {product.purity || "Hallmarked Gold"}
              </span>
            </div>
            <div>
              <span className="text-[#6e655a] block">Weight</span>
              <span className="font-semibold text-[#141210]">
                {product.weightGrams ? `${product.weightGrams}g` : "—"}
                {product.weightTola ? ` (${product.weightTola} Tola)` : ""}
              </span>
            </div>
            <div>
              <span className="text-[#6e655a] block">Availability</span>
              <span
                className={`font-semibold ${
                  product.stockQuantity > 0 ? "text-emerald-800" : "text-red-700"
                }`}
              >
                {product.stockQuantity > 0
                  ? `In Stock (${product.stockQuantity})`
                  : "Out of Stock"}
              </span>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-[#3c362f]">{product.description}</p>

          {/* Dynamic Size Selector (only for categories with requiresSizes = true, e.g. Rings) */}
          {requiresSizeSelection && (
            <div className="space-y-2.5 pt-1">
              <div className="flex items-center justify-between">
                <Label className="mb-0">
                  Select {product.category.sizeLabel} *
                </Label>
                <span className="text-[11px] text-[#6e655a]">
                  Standard Pakistani / US Sizing
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {product.sizes.map((s) => {
                  const soldOutSize = s.stockQuantity !== null && s.stockQuantity <= 0;
                  const active = selectedSize === s.sizeValue;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      disabled={soldOutSize}
                      onClick={() => {
                        setSelectedSize(s.sizeValue);
                        setSizeError(null);
                      }}
                      className={`min-w-[52px] h-11 px-3 rounded-sm border text-sm font-medium transition-all cursor-pointer ${
                        soldOutSize
                          ? "bg-gray-100 text-gray-400 border-gray-200 line-through cursor-not-allowed"
                          : active
                            ? "bg-[#0d0c0b] text-[#c6a15b] border-[#0d0c0b] shadow-sm"
                            : "bg-white text-[#141210] border-[#d8cbb2] hover:border-[#c6a15b]"
                      }`}
                    >
                      {s.sizeValue}
                    </button>
                  );
                })}
              </div>

              {sizeError && (
                <p className="text-xs text-red-700 flex items-center gap-1.5 bg-red-50 border border-red-200 px-3 py-2 rounded-sm">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {sizeError}
                </p>
              )}
            </div>
          )}

          {/* Quantity + Actions */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3">
              <div className="flex items-center border border-[#d8cbb2] bg-white rounded-sm h-12">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-4 h-full hover:bg-[#f2eadc] cursor-pointer"
                >
                  −
                </button>
                <span className="px-3 text-sm font-semibold">{quantity}</span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(product.stockQuantity || 1, q + 1))
                  }
                  className="px-4 h-full hover:bg-[#f2eadc] cursor-pointer"
                >
                  +
                </button>
              </div>

              <Button
                type="button"
                variant="default"
                size="lg"
                disabled={product.stockQuantity <= 0 || adding}
                onClick={handleAddToCart}
                className="flex-1"
              >
                <ShoppingBag className="w-4 h-4" />
                {product.stockQuantity <= 0 ? "Out of Stock" : "Add to Bag"}
              </Button>

              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-12 w-12"
                onClick={() => toggleWishlist(product.id)}
                aria-label="Save to wishlist"
              >
                <Heart
                  className={`w-5 h-5 ${
                    isWished ? "fill-[#c6a15b] text-[#c6a15b]" : ""
                  }`}
                />
              </Button>
            </div>

            <Button
              type="button"
              variant="gold"
              size="lg"
              disabled={product.stockQuantity <= 0 || adding}
              onClick={handleBuyNow}
              className="w-full"
            >
              Buy Now — Express Checkout
            </Button>

            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href={whatsappShareUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-[#866424] hover:underline inline-flex items-center gap-1.5"
              >
                <Share2 className="w-3.5 h-3.5" />
                Inquire / Order via WhatsApp
              </a>
              <button
                type="button"
                onClick={() => {
                  if (navigator.share) {
                    navigator.share({ title: product.name, text: shareText, url: window.location.href });
                  } else {
                    navigator.clipboard.writeText(window.location.href);
                    toast({ title: "Product link copied" });
                  }
                }}
                className="text-xs text-[#6e655a] hover:text-[#141210] cursor-pointer"
              >
                Copy Share Link
              </button>
            </div>
          </div>

          <div className="border-t border-[#e5dac4] pt-4 space-y-2 text-xs text-[#4b433a]">
            <p className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#c6a15b]" />
              Includes official Al Aisha Purity Certificate &amp; Tax Invoice
            </p>
            <p className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#c6a15b]" />
              Complimentary insured courier delivery across Pakistan above PKR 25,000
            </p>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="border-t border-[#e5dac4] pt-12 grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-4">
          <h2 className="font-serif text-2xl sm:text-3xl">
            Client Reviews ({product.reviews.length})
          </h2>
          {product.reviews.length === 0 ? (
            <p className="text-sm text-[#6e655a]">
              Be the first patron to review this handcrafted piece.
            </p>
          ) : (
            <div className="space-y-4">
              {product.reviews.map((r) => (
                <div
                  key={r.id}
                  className="bg-white border border-[#e5dac4] rounded-sm p-5 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm">{r.authorName}</span>
                    {r.isVerifiedPurchase && (
                      <Badge variant="gold">Verified Buyer</Badge>
                    )}
                  </div>
                  <div className="flex gap-1 text-[#c6a15b]">
                    {Array.from({ length: r.rating }).map((_, idx) => (
                      <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                  {r.title && <p className="font-medium text-sm">{r.title}</p>}
                  <p className="text-sm text-[#4b433a]">{r.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <form
          onSubmit={handleReviewSubmit}
          className="bg-white border border-[#e5dac4] rounded-sm p-6 space-y-3 h-fit"
        >
          <h3 className="font-serif text-xl">Leave a Review</h3>
          <div>
            <Label>Your Name *</Label>
            <Input
              required
              value={revName}
              onChange={(e) => setRevName(e.target.value)}
            />
          </div>
          <div>
            <Label>Email *</Label>
            <Input
              type="email"
              required
              value={revEmail}
              onChange={(e) => setRevEmail(e.target.value)}
            />
          </div>
          <div>
            <Label>Rating</Label>
            <select
              value={revRating}
              onChange={(e) => setRevRating(Number(e.target.value))}
              className="w-full h-10 rounded-sm border border-[#d8cbb2] bg-white px-3 text-sm"
            >
              <option value={5}>5 Stars — Exceptional</option>
              <option value={4}>4 Stars — Very Good</option>
              <option value={3}>3 Stars — Good</option>
              <option value={2}>2 Stars — Fair</option>
              <option value={1}>1 Star — Poor</option>
            </select>
          </div>
          <div>
            <Label>Headline</Label>
            <Input
              value={revTitle}
              onChange={(e) => setRevTitle(e.target.value)}
              placeholder="Gorgeous finish and packaging"
            />
          </div>
          <div>
            <Label>Your Experience *</Label>
            <Textarea
              required
              rows={3}
              value={revComment}
              onChange={(e) => setRevComment(e.target.value)}
            />
          </div>
          <Button
            type="submit"
            variant="gold"
            disabled={submittingReview}
            className="w-full"
          >
            {submittingReview ? "Submitting..." : "Submit Review"}
          </Button>
        </form>
      </section>
    </div>
  );
}
