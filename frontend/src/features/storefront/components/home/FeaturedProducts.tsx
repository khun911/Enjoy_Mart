"use client";

import React, { useState, useMemo } from "react";
import Image from "next/image";
import { ShoppingCart, Heart, Eye, Star, ArrowUpDown } from "lucide-react";
import { useCart } from "@/shared/context/CartContext";
import { useWishlist } from "@/shared/context/WishlistContext";
import { useLanguage } from "@/shared/context/LanguageContext";
import { useIsClient } from "@/shared/hooks/useIsClient";
import { featuredProducts as localProducts } from "@/features/storefront/data/products";
import { useApiData } from "@/shared/hooks/useApiData";
import { Product } from "@/shared/types";

const categoryMap: Record<string, string> = {
  electronics: "Electronics",
  fashion: "Fashion",
  home: "Home & Living",
  beauty: "Beauty & Personal Care",
  sports: "Sports & Outdoors",
  toys: "Toys & Games",
  automotive: "Automotive",
  books: "Books & Stationery",
  health: "Health & Wellness",
};

interface FeaturedProductsProps {
  selectedCategory?: string;
  onSelectCategory?: (categoryId: string) => void;
  onQuickView?: (product: Product) => void;
}

export default function FeaturedProducts({
  selectedCategory = "electronics",
  onSelectCategory,
  onQuickView,
}: FeaturedProductsProps) {
  const { t } = useLanguage();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const isClient = useIsClient();
  const featuredProducts = useApiData(
    "/products?collection=featured&limit=100",
    localProducts
  );
  const [sortBy, setSortBy] = useState<
    "featured" | "price-asc" | "price-desc" | "rating"
  >("featured");

  // The selected category is the single source of truth for the filter.
  const activeFilter = categoryMap[selectedCategory] || "All";

  const categories = [
    "All",
    "Electronics",
    "Fashion",
    "Home & Living",
    "Beauty & Personal Care",
    "Sports & Outdoors",
    "Toys & Games",
    "Automotive",
    "Books & Stationery",
    "Health & Wellness",
  ];

  const handleFilterClick = (cat: string) => {
    const entry = Object.entries(categoryMap).find(([, name]) => name === cat);
    onSelectCategory?.(entry ? entry[0] : "all");
  };

  // Filter and sort products
  const displayedProducts = useMemo(() => {
    const list =
      activeFilter === "All"
        ? [...featuredProducts]
        : featuredProducts.filter((p) => p.category === activeFilter);

    if (sortBy === "price-asc") {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-desc") {
      list.sort((a, b) => b.price - a.price);
    } else if (sortBy === "rating") {
      list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    }
    return list;
  }, [featuredProducts, activeFilter, sortBy]);

  return (
    <section id="products" className="w-full space-y-6 scroll-mt-24">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-2 border-b border-gray-100">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-blue-600 block mb-0.5">
            Verified Catalog
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
            {t("featuredProductsTitle")}
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            Browse our full flagship selection with certified warranty and direct dispatch.
          </p>
        </div>

        {/* Sort Selector */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
          <span className="text-xs font-bold text-gray-500">Sort by:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="px-3 py-1.5 bg-slate-50 border border-gray-200 rounded-xl text-xs font-bold text-gray-800 focus:outline-none focus:border-blue-600 cursor-pointer shadow-2xs"
          >
            <option value="featured">Featured & Popular</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>
      </div>

      {/* Category Pills Filter */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {categories.map((cat) => {
          const isActive = activeFilter === cat;
          const count =
            cat === "All"
              ? featuredProducts.length
              : featuredProducts.filter((p) => p.category === cat).length;

          return (
            <button
              key={cat}
              type="button"
              onClick={() => handleFilterClick(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-200 cursor-pointer flex items-center gap-1.5 shrink-0 ${
                isActive
                  ? "bg-blue-600 text-white shadow-sm shadow-blue-500/25"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200/80 hover:text-gray-900"
              }`}
            >
              <span>{cat}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-black ${
                  isActive
                    ? "bg-white/20 text-white"
                    : "bg-white text-gray-500 border border-gray-200"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {displayedProducts.length === 0 && (
        <p className="py-10 text-center text-sm text-gray-500">
          No products in this category yet.
        </p>
      )}

      {/* Products Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
        {displayedProducts.map((product) => {
          const isFavorited = isClient ? isInWishlist(product.id) : false;
          const discount =
            product.originalPrice && product.originalPrice > product.price
              ? Math.round(
                  ((product.originalPrice - product.price) / product.originalPrice) * 100
                )
              : null;

          return (
            <div
              key={product.id}
              className="bg-white border border-gray-200/80 rounded-2xl p-4 flex flex-col justify-between hover:border-blue-300 hover:shadow-xl transition-all duration-300 group relative"
            >
              {/* Badge & Discount */}
              <div className="absolute top-3 left-3 z-10 flex flex-col gap-1 items-start">
                {product.badge && (
                  <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200/80 text-[10px] font-black tracking-tight">
                    {product.badge}
                  </span>
                )}
                {discount && (
                  <span className="px-1.5 py-0.5 rounded-md bg-rose-500 text-white text-[9px] font-black">
                    -{discount}%
                  </span>
                )}
              </div>

              {/* Action Buttons: Heart + Quick View */}
              <div className="absolute top-3 right-3 z-10 flex flex-col gap-1.5">
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    toggleWishlist({
                      id: product.id,
                      name: product.name,
                      price: product.price,
                      image: product.image,
                      category: product.category,
                      rating: product.rating || 5,
                    });
                  }}
                  className={`w-7 h-7 rounded-full flex items-center justify-center transition-all shadow-xs cursor-pointer ${
                    isFavorited
                      ? "bg-rose-500 text-white"
                      : "bg-white/90 text-gray-400 hover:text-rose-500 hover:scale-110"
                  }`}
                  aria-label="Save to wishlist"
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${isFavorited ? "fill-white" : ""}`}
                  />
                </button>

                {onQuickView && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      onQuickView(product);
                    }}
                    className="w-7 h-7 rounded-full bg-white/90 text-gray-500 hover:text-blue-600 hover:scale-110 transition-all shadow-xs flex items-center justify-center cursor-pointer lg:opacity-0 lg:group-hover:opacity-100 focus-visible:opacity-100"
                    title="Quick preview"
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Image */}
              <div
                onClick={() => onQuickView && onQuickView(product)}
                className="relative w-full h-44 rounded-xl overflow-hidden bg-slate-50/70 mb-3 flex items-center justify-center cursor-pointer"
              >
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  className="object-contain p-2 group-hover:scale-105 transition-transform duration-300"
                />
              </div>

              {/* Info */}
              <div className="space-y-1.5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      {product.brand || product.category}
                    </span>
                    {product.salesCount && (
                      <span className="text-[10px] text-emerald-600 font-bold">
                        {product.salesCount}
                      </span>
                    )}
                  </div>

                  <h3
                    onClick={() => onQuickView && onQuickView(product)}
                    className="text-xs sm:text-sm font-bold text-gray-900 line-clamp-1 group-hover:text-blue-600 transition-colors cursor-pointer mt-0.5"
                  >
                    {product.name}
                  </h3>

                  {product.description && (
                    <p className="text-[11px] text-gray-500 line-clamp-2 mt-1 leading-relaxed">
                      {product.description}
                    </p>
                  )}
                </div>

                <div className="pt-3">
                  {/* Rating */}
                  <div className="flex items-center gap-1 mb-2">
                    <div className="flex items-center text-amber-400">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className="w-3 h-3 fill-amber-400 stroke-amber-400"
                        />
                      ))}
                    </div>
                    <span className="text-[10px] text-gray-400 font-bold">
                      {product.rating ?? "New"}
                    </span>
                    <span className="text-[10px] text-gray-400">
                      ({product.reviews ?? 0})
                    </span>
                  </div>

                  {/* Price & Add to Cart */}
                  <div className="flex items-center justify-between pt-1 border-t border-gray-100">
                    <div className="flex flex-col">
                      <span className="text-base sm:text-lg font-black text-gray-900 leading-none">
                        ${product.price.toFixed(2)}
                      </span>
                      {product.originalPrice && product.originalPrice > product.price && (
                        <span className="text-[10px] font-semibold text-gray-400 line-through mt-0.5">
                          ${product.originalPrice.toFixed(2)}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        addToCart({
                          id: product.id,
                          name: product.name,
                          price: product.price,
                          image: product.image,
                          category: product.category,
                        });
                      }}
                      className="p-2.5 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition-all shadow-2xs hover:scale-105 cursor-pointer"
                      aria-label={`Add ${product.name} to cart`}
                    >
                      <ShoppingCart className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
