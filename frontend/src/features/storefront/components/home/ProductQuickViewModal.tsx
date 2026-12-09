"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  X,
  Star,
  ShoppingCart,
  Heart,
  ShieldCheck,
  Truck,
  RotateCcw,
  Check,
} from "lucide-react";
import { Product } from "@/shared/types";
import { useCart } from "@/shared/context/CartContext";
import { useWishlist } from "@/shared/context/WishlistContext";
import { useIsClient } from "@/shared/hooks/useIsClient";

interface ProductQuickViewModalProps {
  product: Product | null;
  onClose: () => void;
}

export default function ProductQuickViewModal({
  product,
  onClose,
}: ProductQuickViewModalProps) {
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const isClient = useIsClient();
  const [quantity, setQuantity] = useState(1);
  const [addedToast, setAddedToast] = useState(false);

  if (!product) return null;

  const isFavorited = isClient ? isInWishlist(product.id) : false;

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addToCart({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        category: product.category,
      });
    }
    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 2500);
  };

  const discountPercent =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(
          ((product.originalPrice - product.price) / product.originalPrice) * 100
        )
      : null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full overflow-hidden border border-slate-200 relative animate-in fade-in zoom-in-95 duration-150">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 text-slate-400 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-full transition cursor-pointer"
          aria-label="Close modal"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Left: Product Image */}
          <div className="relative bg-slate-50 p-6 flex items-center justify-center min-h-[300px] border-b md:border-b-0 md:border-r border-slate-100">
            {discountPercent && (
              <span className="absolute top-4 left-4 z-10 px-2.5 py-1 rounded-full bg-rose-500 text-white font-black text-xs shadow-xs">
                -{discountPercent}%
              </span>
            )}

            <div className="relative w-full h-64 sm:h-72">
              <Image
                src={product.image}
                alt={product.name}
                fill
                className="object-contain p-2 hover:scale-105 transition-transform duration-300"
              />
            </div>
          </div>

          {/* Right: Product Details */}
          <div className="p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              {/* Category & Brand */}
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-lg border border-blue-200/60">
                  {product.category}
                </span>
                {product.brand && (
                  <span className="text-[11px] font-bold text-slate-500">
                    by {product.brand}
                  </span>
                )}
              </div>

              {/* Title */}
              <h3 className="text-lg sm:text-xl font-black text-slate-900 leading-tight">
                {product.name}
              </h3>

              {/* Rating & Reviews */}
              <div className="flex items-center gap-2 text-xs">
                <div className="flex items-center text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className="w-3.5 h-3.5 fill-amber-400 text-amber-400"
                    />
                  ))}
                </div>
                <span className="font-bold text-slate-800">
                  {product.rating || 4.9}
                </span>
                <span className="text-slate-400">
                  ({product.reviews || 120} reviews)
                </span>
                {product.salesCount && (
                  <>
                    <span className="text-slate-300">•</span>
                    <span className="text-emerald-600 font-bold">
                      {product.salesCount}
                    </span>
                  </>
                )}
              </div>

              {/* Price */}
              <div className="flex items-baseline gap-2.5 pt-1">
                <span className="text-2xl font-black text-slate-900">
                  ${product.price.toFixed(2)}
                </span>
                {product.originalPrice && product.originalPrice > product.price && (
                  <span className="text-sm font-semibold text-slate-400 line-through">
                    ${product.originalPrice.toFixed(2)}
                  </span>
                )}
              </div>

              {/* Description */}
              {product.description && (
                <p className="text-xs text-slate-600 leading-relaxed pt-1">
                  {product.description}
                </p>
              )}

              {/* Key Features */}
              {product.features && product.features.length > 0 && (
                <div className="pt-2 space-y-1">
                  {product.features.map((feat, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2 text-[11px] text-slate-700 font-medium"
                    >
                      <Check className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Actions: Quantity + Add to Cart */}
            <div className="space-y-3 pt-4 border-t border-slate-100">
              <div className="flex items-center gap-3">
                {/* Quantity Stepper */}
                <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50 p-1">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-7 h-7 flex items-center justify-center text-slate-600 hover:text-slate-900 font-bold rounded-lg cursor-pointer hover:bg-white transition"
                  >
                    -
                  </button>
                  <span className="w-8 text-center text-xs font-black text-slate-900">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="w-7 h-7 flex items-center justify-center text-slate-600 hover:text-slate-900 font-bold rounded-lg cursor-pointer hover:bg-white transition"
                  >
                    +
                  </button>
                </div>

                {/* Add to Cart Button */}
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="flex-1 py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>
                    {addedToast ? "Added to Cart!" : "Add to Cart"}
                  </span>
                </button>

                {/* Wishlist Button */}
                <button
                  type="button"
                  onClick={() =>
                    toggleWishlist({
                      id: product.id,
                      name: product.name,
                      price: product.price,
                      image: product.image,
                      category: product.category,
                      rating: product.rating || 5,
                    })
                  }
                  className={`p-2.5 rounded-xl border transition cursor-pointer ${
                    isFavorited
                      ? "bg-rose-50 text-rose-600 border-rose-200"
                      : "bg-slate-50 text-slate-500 hover:text-rose-600 border-slate-200 hover:bg-rose-50"
                  }`}
                  aria-label="Save to Wishlist"
                >
                  <Heart
                    className={`w-4 h-4 ${isFavorited ? "fill-rose-500 text-rose-500" : ""}`}
                  />
                </button>
              </div>

              {/* Trust Badges Bar */}
              <div className="grid grid-cols-3 gap-2 pt-2 text-[10px] text-slate-500 text-center font-medium">
                <div className="flex flex-col items-center gap-1 p-2 bg-slate-50 rounded-xl">
                  <ShieldCheck className="w-4 h-4 text-blue-600" />
                  <span>100% Authentic</span>
                </div>
                <div className="flex flex-col items-center gap-1 p-2 bg-slate-50 rounded-xl">
                  <Truck className="w-4 h-4 text-emerald-600" />
                  <span>Fast Dispatch</span>
                </div>
                <div className="flex flex-col items-center gap-1 p-2 bg-slate-50 rounded-xl">
                  <RotateCcw className="w-4 h-4 text-purple-600" />
                  <span>Easy 30d Returns</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
