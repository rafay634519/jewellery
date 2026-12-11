"use client";

import React, { useMemo, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { ProductCard, type ProductCardData } from "./ProductCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { getEffectivePrice } from "@/lib/utils";

interface CategoryFilterOption {
  id: string;
  name: string;
  slug: string;
}

export function CatalogView({
  title,
  subtitle,
  products,
  categories,
  initialCategory = "",
  initialNewArrival = false,
  initialBestSeller = false,
  hideCategorySelect = false,
}: {
  title: string;
  subtitle?: string;
  products: (ProductCardData & { weightGrams: number | null })[];
  categories: CategoryFilterOption[];
  initialCategory?: string;
  initialNewArrival?: boolean;
  initialBestSeller?: boolean;
  hideCategorySelect?: boolean;
}) {
  const [search, setSearch] = useState("");
  const [categorySlug, setCategorySlug] = useState(initialCategory);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sizeFilter, setSizeFilter] = useState("");
  const [minWeight, setMinWeight] = useState("");
  const [maxWeight, setMaxWeight] = useState("");
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [onlyNew, setOnlyNew] = useState(initialNewArrival);
  const [onlyBest, setOnlyBest] = useState(initialBestSeller);
  const [sortBy, setSortBy] = useState<"featured" | "price_asc" | "price_desc">("featured");
  const [mobileFilters, setMobileFilters] = useState(false);

  const availableSizes = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => p.sizes?.forEach((s) => set.add(s.sizeValue)));
    return Array.from(set);
  }, [products]);

  const filtered = useMemo(() => {
    const list = products.filter((p) => {
      const effectivePrice = getEffectivePrice(p.price, p.salePrice);
      if (
        search.trim() &&
        !p.name.toLowerCase().includes(search.toLowerCase()) &&
        !(p.purity || "").toLowerCase().includes(search.toLowerCase())
      ) {
        return false;
      }
      if (categorySlug && p.category.name.toLowerCase() !== categorySlug.toLowerCase()) {
        const matchedCat = categories.find((c) => c.slug === categorySlug);
        if (matchedCat && p.category.name !== matchedCat.name) return false;
      }
      if (minPrice && effectivePrice < Number(minPrice)) return false;
      if (maxPrice && effectivePrice > Number(maxPrice)) return false;
      if (sizeFilter && !p.sizes?.some((s) => s.sizeValue === sizeFilter)) return false;
      if (minWeight && (p.weightGrams ?? 0) < Number(minWeight)) return false;
      if (maxWeight && (p.weightGrams ?? 0) > Number(maxWeight)) return false;
      if (onlyAvailable && p.stockQuantity <= 0) return false;
      if (onlyNew && !p.isNewArrival) return false;
      if (onlyBest && !p.isBestSeller) return false;
      return true;
    });

    if (sortBy === "price_asc") {
      return [...list].sort(
        (a, b) =>
          getEffectivePrice(a.price, a.salePrice) -
          getEffectivePrice(b.price, b.salePrice)
      );
    }
    if (sortBy === "price_desc") {
      return [...list].sort(
        (a, b) =>
          getEffectivePrice(b.price, b.salePrice) -
          getEffectivePrice(a.price, a.salePrice)
      );
    }
    return list;
  }, [
    products,
    search,
    categorySlug,
    categories,
    minPrice,
    maxPrice,
    sizeFilter,
    minWeight,
    maxWeight,
    onlyAvailable,
    onlyNew,
    onlyBest,
    sortBy,
  ]);

  function clearFilters() {
    setSearch("");
    if (!hideCategorySelect) setCategorySlug("");
    setMinPrice("");
    setMaxPrice("");
    setSizeFilter("");
    setMinWeight("");
    setMaxWeight("");
    setOnlyAvailable(false);
    setOnlyNew(false);
    setOnlyBest(false);
  }

  const filterSidebar = (
    <div className="space-y-5 text-sm">
      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-[#4b433a] block mb-1.5">
          Search
        </label>
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Ring, Jhumka, 22K..."
        />
      </div>

      {!hideCategorySelect && (
        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-[#4b433a] block mb-1.5">
            Category
          </label>
          <select
            value={categorySlug}
            onChange={(e) => setCategorySlug(e.target.value)}
            className="w-full h-10 rounded-sm border border-[#d8cbb2] bg-white px-3 text-sm"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-[#4b433a] block mb-1.5">
          Price Range (PKR)
        </label>
        <div className="grid grid-cols-2 gap-2">
          <Input
            type="number"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
          />
          <Input
            type="number"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
          />
        </div>
      </div>

      {availableSizes.length > 0 && (
        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-[#4b433a] block mb-1.5">
            Size
          </label>
          <div className="flex flex-wrap gap-1.5">
            {availableSizes.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSizeFilter(sizeFilter === s ? "" : s)}
                className={`px-2.5 py-1 text-xs rounded-sm border cursor-pointer ${
                  sizeFilter === s
                    ? "bg-[#0d0c0b] text-[#c6a15b] border-[#0d0c0b]"
                    : "bg-white border-[#d8cbb2] hover:border-[#c6a15b]"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-[#4b433a] block mb-1.5">
          Weight (Grams)
        </label>
        <div className="grid grid-cols-2 gap-2">
          <Input
            type="number"
            step="0.5"
            placeholder="Min g"
            value={minWeight}
            onChange={(e) => setMinWeight(e.target.value)}
          />
          <Input
            type="number"
            step="0.5"
            placeholder="Max g"
            value={maxWeight}
            onChange={(e) => setMaxWeight(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-2 pt-1">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={onlyAvailable}
            onChange={(e) => setOnlyAvailable(e.target.checked)}
          />
          In Stock Only
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={onlyNew}
            onChange={(e) => setOnlyNew(e.target.checked)}
          />
          New Arrivals
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={onlyBest}
            onChange={(e) => setOnlyBest(e.target.checked)}
          />
          Best Sellers
        </label>
      </div>

      <Button type="button" variant="outline" size="sm" onClick={clearFilters} className="w-full">
        Reset Filters
      </Button>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="border-b border-[#e5dac4] pb-6 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#9e7b38]">
            Al Aisha Jewellers
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl mt-1">{title}</h1>
          {subtitle && (
            <p className="text-sm text-[#6e655a] mt-2 max-w-2xl">{subtitle}</p>
          )}
        </div>

        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="lg:hidden"
            onClick={() => setMobileFilters(true)}
          >
            <SlidersHorizontal className="w-4 h-4" /> Filters
          </Button>
          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value as "featured" | "price_asc" | "price_desc")
            }
            className="h-9 rounded-sm border border-[#d8cbb2] bg-white px-3 text-xs uppercase tracking-wider"
          >
            <option value="featured">Sort: Curated</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <aside className="hidden lg:block bg-white border border-[#e5dac4] rounded-sm p-5 h-fit sticky top-24">
          {filterSidebar}
        </aside>

        {mobileFilters && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-black/50"
              onClick={() => setMobileFilters(false)}
            />
            <div className="relative z-10 w-80 max-w-[85vw] bg-white h-full p-6 overflow-y-auto">
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#e5dac4]">
                <span className="font-serif text-xl">Refine Selection</span>
                <button onClick={() => setMobileFilters(false)}>
                  <X className="w-5 h-5" />
                </button>
              </div>
              {filterSidebar}
            </div>
          </div>
        )}

        <div className="lg:col-span-3">
          <p className="text-xs text-[#6e655a] mb-4">
            Showing {filtered.length} piece{filtered.length === 1 ? "" : "s"}
          </p>
          {filtered.length === 0 ? (
            <div className="bg-white border border-[#e5dac4] rounded-sm p-12 text-center space-y-3">
              <p className="font-serif text-2xl">No pieces match these filters</p>
              <Button variant="gold" onClick={clearFilters}>
                Clear Filters
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
              {filtered.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
