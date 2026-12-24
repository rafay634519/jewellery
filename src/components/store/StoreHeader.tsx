"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSession } from "next-auth/react";
import {
  Search,
  Heart,
  ShoppingBag,
  User,
  Menu,
  X,
  Globe,
} from "lucide-react";
import { useCart } from "./CartContext";
import { formatPKR, getEffectivePrice } from "@/lib/utils";

interface SearchHit {
  id: string;
  name: string;
  slug: string;
  price: number;
  salePrice: number | null;
  purity: string | null;
  images: { url: string }[];
}

export function StoreHeader({
  announcementText,
  announcementEnabled,
  storeName,
}: {
  announcementText: string;
  announcementEnabled: boolean;
  storeName: string;
}) {
  const { data: session } = useSession();
  const { totalCount, wishlistIds, setDrawerOpen } = useCart();
  const [mobileMenu, setMobileMenu] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [lang, setLang] = useState<"en" | "ur">("en");

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (query.trim().length < 2) {
        setHits([]);
        return;
      }
      const res = await fetch(`/api/store/search?q=${encodeURIComponent(query.trim())}`);
      if (res.ok) {
        const data = await res.json();
        setHits(data.products || []);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [query]);

  // Lock page scroll while the mobile menu is open
  useEffect(() => {
    if (!mobileMenu) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileMenu]);

  function toggleDirection() {
    const next = lang === "en" ? "ur" : "en";
    setLang(next);
    document.documentElement.dir = next === "ur" ? "rtl" : "ltr";
    document.documentElement.lang = next;
  }

  return (
    <header className="sticky top-0 z-40 bg-[#faf7f2]/95 backdrop-blur-md border-b border-[#e5dac4]">
      {announcementEnabled && announcementText && (
        <div className="bg-[#0d0c0b] text-[#e8d9be] text-[11px] sm:text-xs py-2 px-4 text-center tracking-wider">
          {announcementText}
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-4">
        {/* Left: Mobile Menu + Primary Nav */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileMenu(true)}
            className="lg:hidden p-2.5 -ml-2.5 text-[#141210]"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <nav className="hidden lg:flex items-center gap-6 text-xs uppercase tracking-[0.16em] font-medium text-[#2c2824]">
            <Link href="/shop" className="hover:text-[#9e7b38] transition-colors">
              Shop All
            </Link>
            <Link href="/rings" className="hover:text-[#9e7b38] transition-colors">
              Rings
            </Link>
            <Link href="/earrings" className="hover:text-[#9e7b38] transition-colors">
              Earrings
            </Link>
            <Link href="/about-us" className="hover:text-[#9e7b38] transition-colors">
              Heritage
            </Link>
          </nav>
        </div>

        {/* Center Wordmark */}
        <Link href="/" className="text-center shrink-0">
          <span className="block font-serif text-base min-[400px]:text-lg sm:text-2xl lg:text-[28px] tracking-[0.06em] sm:tracking-[0.12em] uppercase text-[#0d0c0b] whitespace-nowrap">
            {storeName}
          </span>
          <span className="hidden sm:block text-[9px] uppercase tracking-[0.35em] text-[#9e7b38] -mt-1">
            Fine Jewellery · Pakistan
          </span>
        </Link>

        {/* Right: Utility Nav */}
        <div className="flex items-center gap-1 sm:gap-4">
          <Link
            href="/track-order"
            className="hidden xl:inline-block text-xs uppercase tracking-[0.14em] text-[#4b433a] hover:text-[#9e7b38]"
          >
            Track Order
          </Link>

          <button
            onClick={toggleDirection}
            title="Toggle English / Urdu RTL layout preview"
            className="hidden sm:inline-flex items-center gap-1 text-[11px] px-2 py-1 rounded-sm border border-[#e5dac4] text-[#4b433a] hover:border-[#c6a15b] cursor-pointer"
          >
            <Globe className="w-3 h-3 text-[#9e7b38]" />
            {lang === "en" ? "EN" : "UR"}
          </button>

          <button
            onClick={() => setSearchOpen((v) => !v)}
            className="p-2 text-[#141210] hover:text-[#9e7b38] cursor-pointer"
            aria-label="Search jewellery"
          >
            <Search className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          <Link
            href="/wishlist"
            className="relative hidden sm:inline-flex p-2 text-[#141210] hover:text-[#9e7b38]"
            aria-label="Wishlist"
          >
            <Heart className="w-4 h-4 sm:w-5 sm:h-5" />
            {wishlistIds.length > 0 && (
              <span className="absolute top-1 right-0.5 w-4 h-4 rounded-full bg-[#c6a15b] text-[#0d0c0b] text-[10px] font-bold flex items-center justify-center">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          <Link
            href={session?.user ? "/account" : "/login"}
            className="hidden sm:inline-flex p-2 text-[#141210] hover:text-[#9e7b38]"
            aria-label="Account"
          >
            <User className="w-5 h-5" />
          </Link>

          <button
            onClick={() => setDrawerOpen(true)}
            className="relative hidden lg:inline-flex p-2 text-[#141210] hover:text-[#9e7b38] cursor-pointer"
            aria-label="Open shopping bag"
          >
            <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
            {totalCount > 0 && (
              <span className="absolute top-1 right-0.5 w-4 h-4 rounded-full bg-[#0d0c0b] text-[#c6a15b] text-[10px] font-bold flex items-center justify-center">
                {totalCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Live Search Dropdown */}
      {searchOpen && (
        <div className="border-t border-[#e5dac4] bg-white px-4 py-4">
          <div className="max-w-2xl mx-auto relative">
            <div className="flex items-center gap-2 border border-[#d8cbb2] rounded-sm px-3 h-11 bg-[#faf7f2]">
              <Search className="w-4 h-4 text-[#8b8175]" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search gold rings, kundan earrings, 22K, SKU..."
                className="flex-1 bg-transparent text-sm focus:outline-none"
              />
              <button
                onClick={() => {
                  setSearchOpen(false);
                  setQuery("");
                }}
                className="text-[#8b8175] hover:text-black cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {hits.length > 0 && (
              <div className="mt-2 border border-[#e5dac4] rounded-sm bg-white shadow-lg divide-y divide-[#f2eadc]">
                {hits.map((hit) => (
                  <Link
                    key={hit.id}
                    href={`/product/${hit.slug}`}
                    onClick={() => setSearchOpen(false)}
                    className="flex items-center gap-3 p-3 hover:bg-[#faf7f2]"
                  >
                    <div className="relative w-11 h-11 rounded-sm overflow-hidden bg-[#f2eadc] shrink-0">
                      {hit.images[0]?.url && (
                        <Image
                          src={hit.images[0].url}
                          alt={hit.name}
                          fill
                          sizes="44px"
                          className="object-cover"
                        />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{hit.name}</p>
                      <p className="text-xs text-[#6e655a]">{hit.purity}</p>
                    </div>
                    <span className="text-sm font-semibold">
                      {formatPKR(getEffectivePrice(hit.price, hit.salePrice))}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileMenu && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileMenu(false)}
          />
          <div className="relative z-10 w-72 max-w-[82vw] h-full bg-[#0d0c0b] text-[#faf7f2] p-6 flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-[#25201b]">
              <span className="font-serif text-xl tracking-wider text-[#c6a15b]">
                {storeName}
              </span>
              <button onClick={() => setMobileMenu(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 py-6 flex flex-col gap-4 text-sm uppercase tracking-widest">
              <Link href="/" onClick={() => setMobileMenu(false)}>Home</Link>
              <Link href="/shop" onClick={() => setMobileMenu(false)}>Shop All</Link>
              <Link href="/rings" onClick={() => setMobileMenu(false)}>Rings</Link>
              <Link href="/earrings" onClick={() => setMobileMenu(false)}>Earrings</Link>
              <Link href="/track-order" onClick={() => setMobileMenu(false)}>Track Order</Link>
              <Link href="/about-us" onClick={() => setMobileMenu(false)}>About Us</Link>
              <Link href="/contact" onClick={() => setMobileMenu(false)}>Contact</Link>
              <Link href="/faq" onClick={() => setMobileMenu(false)}>FAQ</Link>
              <Link
                href={session?.user ? "/account" : "/login"}
                onClick={() => setMobileMenu(false)}
                className="text-[#c6a15b] pt-2 border-t border-[#25201b]"
              >
                {session?.user ? "My Account" : "Sign In / Register"}
              </Link>
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}
