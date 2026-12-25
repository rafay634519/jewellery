"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import Image from "next/image";
import { X, ShoppingBag, Trash2, Plus, Minus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPKR, getEffectivePrice } from "@/lib/utils";
import { useToast } from "@/components/providers";

export interface CartItemView {
  id: string;
  productId: string;
  sizeValue: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    salePrice: number | null;
    purity: string | null;
    category: { name: string; requiresSizes: boolean; sizeLabel: string };
    images: { url: string }[];
  };
}

interface CartContextValue {
  items: CartItemView[];
  wishlistIds: string[];
  subtotal: number;
  totalCount: number;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  addToCart: (input: {
    productId: string;
    sizeValue?: string;
    quantity?: number;
    openDrawer?: boolean;
  }) => Promise<boolean>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  toggleWishlist: (productId: string) => Promise<void>;
  refreshCart: () => Promise<void>;
}

const CartContext = createContext<CartContextValue>({
  items: [],
  wishlistIds: [],
  subtotal: 0,
  totalCount: 0,
  drawerOpen: false,
  setDrawerOpen: () => {},
  addToCart: async () => false,
  updateQuantity: async () => {},
  removeItem: async () => {},
  clearCart: async () => {},
  toggleWishlist: async () => {},
  refreshCart: async () => {},
});

export function useCart() {
  return useContext(CartContext);
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { toast } = useToast();
  const { data: session } = useSession();
  const [items, setItems] = useState<CartItemView[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const refreshCart = useCallback(async () => {
    try {
      const [cartRes, wishRes] = await Promise.all([
        fetch("/api/store/cart", { cache: "no-store" }),
        fetch("/api/store/wishlist", { cache: "no-store" }),
      ]);
      if (cartRes.ok) {
        const cartData = await cartRes.json();
        setItems(cartData.items || []);
      }
      if (wishRes.ok) {
        const wishData = await wishRes.json();
        setWishlistIds(
          (wishData.items || []).map((w: { productId: string }) => w.productId)
        );
      }
    } catch {
      // Non-fatal offline/network error
    }
  }, []);

  // Re-load cart + wishlist on first load and whenever the user signs in/out
  const userId = session?.user?.id;
  useEffect(() => {
    refreshCart();
  }, [refreshCart, userId]);

  const addToCart = useCallback(
    async ({
      productId,
      sizeValue = "",
      quantity = 1,
      openDrawer = true,
    }: {
      productId: string;
      sizeValue?: string;
      quantity?: number;
      openDrawer?: boolean;
    }): Promise<boolean> => {
      try {
        const res = await fetch("/api/store/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId, sizeValue, quantity }),
        });
        const data = await res.json();
        if (!res.ok) {
          toast({
            title: "Cannot add to bag",
            description: data.error || "Please check options",
            variant: "error",
          });
          return false;
        }
        setItems(data.items || []);
        if (openDrawer) setDrawerOpen(true);
        toast({ title: "Added to your shopping bag" });
        return true;
      } catch {
        toast({ title: "Network error", variant: "error" });
        return false;
      }
    },
    [toast]
  );

  const updateQuantity = useCallback(async (itemId: string, quantity: number) => {
    const res = await fetch("/api/store/cart", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ itemId, quantity }),
    });
    if (res.ok) {
      const data = await res.json();
      setItems(data.items || []);
    }
  }, []);

  const removeItem = useCallback(async (itemId: string) => {
    const res = await fetch(`/api/store/cart?itemId=${encodeURIComponent(itemId)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setItems((prev) => prev.filter((i) => i.id !== itemId));
    }
  }, []);

  const clearCart = useCallback(async () => {
    const res = await fetch("/api/store/cart", { method: "DELETE" });
    if (res.ok) setItems([]);
  }, []);

  const toggleWishlist = useCallback(
    async (productId: string) => {
      const res = await fetch("/api/store/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });
      if (res.ok) {
        const data = await res.json();
        setWishlistIds((prev) =>
          data.added
            ? Array.from(new Set([...prev, productId]))
            : prev.filter((id) => id !== productId)
        );
        toast({
          title: data.added ? "Saved to Wishlist" : "Removed from Wishlist",
        });
      }
    },
    [toast]
  );

  const subtotal = items.reduce((sum, item) => {
    const price = getEffectivePrice(item.product.price, item.product.salePrice);
    return sum + price * item.quantity;
  }, 0);

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        wishlistIds,
        subtotal,
        totalCount,
        drawerOpen,
        setDrawerOpen,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        toggleWishlist,
        refreshCart,
      }}
    >
      {children}

      {/* Slide-over Shopping Bag Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-[1px]"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative z-10 w-full max-w-md bg-[#faf7f2] h-full flex flex-col shadow-2xl border-l border-[#e5dac4]">
            <div className="px-6 py-4 bg-[#0d0c0b] text-[#faf7f2] flex items-center justify-between border-b border-[#c6a15b]/40">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-[#c6a15b]" />
                <span className="font-serif text-lg">Your Bag ({totalCount})</span>
              </div>
              <button
                onClick={() => setDrawerOpen(false)}
                className="text-[#c8bca9] hover:text-white cursor-pointer"
                aria-label="Close bag"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {items.length === 0 ? (
                <div className="text-center py-16 space-y-3">
                  <ShoppingBag className="w-10 h-10 text-[#c6a15b] mx-auto opacity-60" />
                  <p className="font-serif text-xl text-[#141210]">
                    Your shopping bag is empty
                  </p>
                  <p className="text-xs text-[#6e655a]">
                    Explore our handcrafted 22K gold rings and bridal earrings.
                  </p>
                  <Link href="/shop" onClick={() => setDrawerOpen(false)}>
                    <Button variant="gold" className="mt-2">
                      Explore Collection
                    </Button>
                  </Link>
                </div>
              ) : (
                items.map((item) => {
                  const unitPrice = getEffectivePrice(
                    item.product.price,
                    item.product.salePrice
                  );
                  return (
                    <div
                      key={item.id}
                      className="flex gap-4 pb-4 border-b border-[#e5dac4]"
                    >
                      <Link
                        href={`/product/${item.product.slug}`}
                        onClick={() => setDrawerOpen(false)}
                        className="relative w-20 h-20 rounded-sm overflow-hidden bg-white border border-[#e5dac4] shrink-0"
                      >
                        {item.product.images[0]?.url && (
                          <Image
                            src={item.product.images[0].url}
                            alt={item.product.name}
                            fill
                            sizes="80px"
                            className="object-cover"
                          />
                        )}
                      </Link>
                      <div className="flex-1 min-w-0">
                        <Link
                          href={`/product/${item.product.slug}`}
                          onClick={() => setDrawerOpen(false)}
                          className="font-medium text-sm text-[#141210] hover:text-[#9e7b38] line-clamp-1"
                        >
                          {item.product.name}
                        </Link>
                        <p className="text-xs text-[#6e655a] mt-0.5">
                          {item.product.purity || item.product.category.name}
                          {item.sizeValue ? ` · Size ${item.sizeValue}` : ""}
                        </p>
                        <p className="text-sm font-semibold mt-1">
                          {formatPKR(unitPrice * item.quantity)}
                        </p>
                        <div className="flex items-center justify-between mt-2">
                          <div className="inline-flex items-center border border-[#d8cbb2] bg-white rounded-sm">
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="p-1.5 hover:bg-[#f2eadc] cursor-pointer"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2.5 text-xs font-medium">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="p-1.5 hover:bg-[#f2eadc] cursor-pointer"
                              aria-label="Increase quantity"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <button
                            onClick={() => removeItem(item.id)}
                            className="text-[#8b8175] hover:text-red-700 cursor-pointer"
                            aria-label="Remove item"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {items.length > 0 && (
              <div className="p-6 bg-white border-t border-[#e5dac4] space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#6e655a]">Subtotal</span>
                  <span className="font-serif text-xl font-semibold">
                    {formatPKR(subtotal)}
                  </span>
                </div>
                <p className="text-[11px] text-[#6e655a]">
                  Insured delivery &amp; promo codes calculated at checkout.
                </p>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <Link href="/cart" onClick={() => setDrawerOpen(false)}>
                    <Button variant="outline" className="w-full">
                      View Bag
                    </Button>
                  </Link>
                  <Link href="/checkout" onClick={() => setDrawerOpen(false)}>
                    <Button variant="gold" className="w-full">
                      Checkout
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </CartContext.Provider>
  );
}
