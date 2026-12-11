"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart } from "lucide-react";
import { formatPKR, calculateDiscountPercent } from "@/lib/utils";
import { useCart } from "./CartContext";

export interface ProductCardData {
  id: string;
  name: string;
  slug: string;
  price: number;
  salePrice: number | null;
  purity: string | null;
  weightGrams: number | null;
  stockQuantity: number;
  isNewArrival: boolean;
  isBestSeller: boolean;
  category: { name: string; requiresSizes: boolean };
  images: { url: string; altText: string | null }[];
  sizes?: { sizeValue: string }[];
}

export function ProductCard({ product }: { product: ProductCardData }) {
  const { wishlistIds, toggleWishlist } = useCart();
  const isWished = wishlistIds.includes(product.id);
  const discount = calculateDiscountPercent(product.price, product.salePrice);
  const primaryImage = product.images[0]?.url;
  const secondaryImage = product.images[1]?.url;

  return (
    <div className="group bg-white border border-[#e8decb] rounded-sm overflow-hidden flex flex-col transition-all duration-300 hover:shadow-[0_12px_32px_rgba(20,18,16,0.08)]">
      <div className="relative aspect-[4/5] bg-[#f4efe5] overflow-hidden">
        <Link href={`/product/${product.slug}`} className="block w-full h-full">
          {primaryImage ? (
            <>
              <Image
                src={primaryImage}
                alt={product.images[0]?.altText || product.name}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className={`object-cover transition-transform duration-700 ${
                  secondaryImage
                    ? "group-hover:opacity-0"
                    : "group-hover:scale-105"
                }`}
              />
              {secondaryImage && (
                <Image
                  src={secondaryImage}
                  alt={product.name}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  className="object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-hover:scale-105"
                />
              )}
            </>
          ) : (
            <div className="w-full h-full flex items-center justify-center text-xs text-[#8b8175]">
              No Image
            </div>
          )}
        </Link>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
          {product.isNewArrival && (
            <span className="bg-[#0d0c0b] text-[#c6a15b] text-[10px] uppercase tracking-widest px-2.5 py-1 rounded-sm">
              New
            </span>
          )}
          {discount > 0 && (
            <span className="bg-[#9e7b38] text-white text-[10px] uppercase tracking-widest px-2.5 py-1 rounded-sm">
              -{discount}%
            </span>
          )}
          {product.stockQuantity <= 0 && (
            <span className="bg-red-900/90 text-white text-[10px] uppercase tracking-widest px-2.5 py-1 rounded-sm">
              Sold Out
            </span>
          )}
        </div>

        {/* Wishlist button */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label="Toggle wishlist"
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-xs hover:bg-[#0d0c0b] hover:text-[#c6a15b] transition-colors cursor-pointer"
        >
          <Heart
            className={`w-4 h-4 ${
              isWished ? "fill-[#c6a15b] text-[#c6a15b]" : ""
            }`}
          />
        </button>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-2">
        <div>
          <p className="text-[11px] uppercase tracking-widest text-[#866424]">
            {product.category.name}
            {product.purity ? ` · ${product.purity}` : ""}
          </p>
          <Link
            href={`/product/${product.slug}`}
            className="font-serif text-lg text-[#141210] hover:text-[#9e7b38] transition-colors line-clamp-1 mt-0.5 block"
          >
            {product.name}
          </Link>
          {product.category.requiresSizes && product.sizes && product.sizes.length > 0 && (
            <p className="text-[11px] text-[#6e655a] mt-0.5">
              Sizes: {product.sizes.map((s) => s.sizeValue).join(", ")}
            </p>
          )}
        </div>

        <div className="pt-1 flex items-baseline gap-2">
          {product.salePrice ? (
            <>
              <span className="font-semibold text-sm text-[#141210]">
                {formatPKR(product.salePrice)}
              </span>
              <span className="text-xs line-through text-[#8b8175]">
                {formatPKR(product.price)}
              </span>
            </>
          ) : (
            <span className="font-semibold text-sm text-[#141210]">
              {formatPKR(product.price)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
