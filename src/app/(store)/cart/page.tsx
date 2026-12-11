"use client";

import Link from "next/link";
import Image from "next/image";
import { Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { useCart } from "@/components/store/CartContext";
import { Button } from "@/components/ui/button";
import { formatPKR, getEffectivePrice } from "@/lib/utils";

export default function CartPage() {
  const { items, subtotal, updateQuantity, removeItem } = useCart();

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="font-serif text-3xl sm:text-4xl mb-8">Your Shopping Bag</h1>

      {items.length === 0 ? (
        <div className="bg-white border border-[#e5dac4] rounded-sm p-14 text-center space-y-4">
          <ShoppingBag className="w-12 h-12 text-[#c6a15b] mx-auto opacity-70" />
          <p className="font-serif text-2xl">Your bag is currently empty</p>
          <p className="text-sm text-[#6e655a]">
            Discover handcrafted 22K gold rings and bridal earrings.
          </p>
          <Link href="/shop">
            <Button variant="gold" size="lg">
              Explore Collection
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-white border border-[#e5dac4] rounded-sm divide-y divide-[#efe7d8]">
            {items.map((item) => {
              const unitPrice = getEffectivePrice(
                item.product.price,
                item.product.salePrice
              );
              return (
                <div key={item.id} className="p-5 flex gap-4 sm:gap-6">
                  <Link
                    href={`/product/${item.product.slug}`}
                    className="relative w-24 h-24 rounded-sm overflow-hidden bg-[#f4efe5] shrink-0"
                  >
                    {item.product.images[0]?.url && (
                      <Image
                        src={item.product.images[0].url}
                        alt={item.product.name}
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    )}
                  </Link>
                  <div className="flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <Link
                        href={`/product/${item.product.slug}`}
                        className="font-serif text-xl hover:text-[#9e7b38]"
                      >
                        {item.product.name}
                      </Link>
                      <p className="text-xs text-[#6e655a] mt-1">
                        {item.product.purity || item.product.category.name}
                        {item.sizeValue ? ` · Size ${item.sizeValue}` : ""}
                      </p>
                      <p className="text-sm font-medium mt-1">
                        {formatPKR(unitPrice)} each
                      </p>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="inline-flex items-center border border-[#d8cbb2] rounded-sm">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="px-3 py-1.5 hover:bg-[#f2eadc] cursor-pointer"
                        >
                          −
                        </button>
                        <span className="px-3 text-sm font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="px-3 py-1.5 hover:bg-[#f2eadc] cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                      <span className="font-semibold text-sm w-28 text-right">
                        {formatPKR(unitPrice * item.quantity)}
                      </span>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="text-[#8b8175] hover:text-red-700 cursor-pointer"
                        aria-label="Remove"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="bg-white border border-[#e5dac4] rounded-sm p-6 h-fit space-y-4">
            <h2 className="font-serif text-2xl border-b border-[#efe7d8] pb-3">
              Order Summary
            </h2>
            <div className="flex justify-between text-sm">
              <span className="text-[#6e655a]">Subtotal</span>
              <span className="font-semibold">{formatPKR(subtotal)}</span>
            </div>
            <div className="flex justify-between text-xs text-[#6e655a]">
              <span>Insured Delivery</span>
              <span>Calculated at checkout</span>
            </div>
            <Link href="/checkout" className="block pt-2">
              <Button variant="gold" size="lg" className="w-full">
                Proceed to Checkout <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
