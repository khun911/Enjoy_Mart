"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Star, ShoppingCart, Heart, Eye } from "lucide-react";
import { useCart } from "@/shared/context/CartContext";
import { useWishlist } from "@/shared/context/WishlistContext";
import { useLanguage } from "@/shared/context/LanguageContext";
import { useIsClient } from "@/shared/hooks/useIsClient";
import { bestSellerProducts as localProducts } from "@/features/storefront/data/products";
import { useApiData } from "@/shared/hooks/useApiData";
import { Product } from "@/shared/types";

interface BestSellersProps {
  onQuickView?: (product: Product) => void;
}

export default function BestSellers({ onQuickView }: BestSellersProps) {
  const { t } = useLanguage();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const isClient = useIsClient();
  const bestSellerProducts = useApiData(
    "/products?collection=bestSellers&limit=10",
    localProducts
  );

  return (
    <section id="best-sellers" className="w-full space-y-5 scroll-mt-24">
      {/* Header */}
      <div className="flex items-center justify-between pb-1 border-b border-gray-100">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-blue-600 block mb-0.5">
            Top Demand
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
            {t("bestSellersTitle")}
          </h2>
        </div>
        <Link
          href="#products"
          className="text-xs sm:text-sm font-bold text-blue-600 hover:text-blue-700 transition"
        >
          {t("viewAll")} →
        </Link>
      </div>

      {/* Grid of Best Sellers */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
        {bestSellerProducts.map((product) => {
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
              className="bg-white border border-gray-200/80 rounded-2xl p-4 flex flex-col justify-between hover:border-blue-300 hover:shadow-lg transition-all duration-300 group relative"
            >
              {/* Floating Badge (e.g. Official Warranty or Discount) */}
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

              {/* Floating Action Buttons: Heart + Quick View */}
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
                className="relative w-full h-40 rounded-xl overflow-hidden bg-slate-50/70 mb-3 flex items-center justify-center cursor-pointer"
              >
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                  className="object-contain p-2 group-hover:scale-105 transition-transform duration-300"
                />
              </div>

              {/* Info */}
              <div className="space-y-1.5 flex-1">
                {product.brand && (
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    {product.brand}
                  </span>
                )}

                <h3
                  onClick={() => onQuickView && onQuickView(product)}
                  className="text-xs sm:text-sm font-bold text-gray-900 line-clamp-1 group-hover:text-blue-600 transition-colors cursor-pointer"
                >
                  {product.name}
                </h3>

                {/* Star Rating & Sold count */}
                <div className="flex items-center justify-between text-xs pt-0.5">
                  <div className="flex items-center gap-1">
                    <div className="flex items-center text-amber-400">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className="w-3 h-3 fill-amber-400 stroke-amber-400"
                        />
                      ))}
                    </div>
                    <span className="text-[10px] text-gray-400 font-bold">
                      {product.rating || 4.9}
                    </span>
                  </div>
                  {product.salesCount && (
                    <span className="text-[10px] text-emerald-600 font-bold">
                      {product.salesCount}
                    </span>
                  )}
                </div>

                {/* Price & Add to Cart Button */}
                <div className="flex items-center justify-between pt-2">
                  <div className="flex flex-col">
                    <span className="text-base font-black text-gray-900 leading-none">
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
                    className="p-2 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition-all shadow-2xs hover:scale-105 cursor-pointer"
                    aria-label={`Add ${product.name} to cart`}
                  >
                    <ShoppingCart className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
