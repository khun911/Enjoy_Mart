"use client";

import React from "react";
import { Star, ShieldCheck, HeartHandshake } from "lucide-react";

const reviews = [
  {
    id: "rev-1",
    author: "Sophea Meng",
    city: "Phnom Penh, Cambodia",
    rating: 5,
    title: "100% Genuine MacBook with Next-Day Delivery!",
    comment:
      "Ordered the MacBook Air M3 and received it the very next afternoon in Sen Sok. Box was factory sealed with Apple serial check fully verified.",
    productPurchased: "MacBook Air M3 15-inch",
    verified: true,
    date: "2 days ago",
  },
  {
    id: "rev-2",
    author: "Vireak Botum",
    city: "Siem Reap, Cambodia",
    rating: 5,
    title: "Best Espresso Machine for Home Barista",
    comment:
      "The Breville Barista Touch arrived in pristine packaging. Super easy to dial in beans and make cafe-level flat whites. Customer service was outstanding.",
    productPurchased: "Barista Touch Espresso Machine",
    verified: true,
    date: "5 days ago",
  },
  {
    id: "rev-3",
    author: "Jonathan Lee",
    city: "Singapore / Phnom Penh",
    rating: 5,
    title: "Smooth Bakong KHQR & Fast Dispatch",
    comment:
      "Checked out using Bakong KHQR instant scan, got instant invoice PDF, and tracked the delivery live through their ERP watchtower. Exceptional standard.",
    productPurchased: "Sony WH-1000XM5 Headphones",
    verified: true,
    date: "1 week ago",
  },
  {
    id: "rev-4",
    author: "Dara Sovann",
    city: "Battambang, Cambodia",
    rating: 5,
    title: "Authentic Nike Kicks & Great Cushioning",
    comment:
      "Comfortable for all-day walking and running errands. Beautiful design and true to size. Will definitely order from Enjoy-Mart again!",
    productPurchased: "Nike Air Max 270 Lifestyle",
    verified: true,
    date: "2 weeks ago",
  },
];

export default function CustomerReviewsSection() {
  return (
    <section className="w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-blue-600 uppercase tracking-widest mb-1">
            <HeartHandshake className="w-4 h-4 text-blue-600" />
            <span>Customer Satisfaction</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Loved by 50,000+ Verified Shoppers
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Real feedback from verified buyers across Cambodia and Southeast Asia.
          </p>
        </div>

        {/* Rating Metric Pill */}
        <div className="flex items-center gap-3 bg-white border border-slate-200/90 rounded-2xl px-4 py-2.5 shadow-2xs self-start sm:self-auto">
          <div className="flex items-center gap-1 text-amber-500">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
            ))}
          </div>
          <div className="text-xs">
            <strong className="text-slate-900 font-black">4.9 / 5.0</strong>
            <span className="text-slate-400 ml-1">(18,400+ reviews)</span>
          </div>
        </div>
      </div>

      {/* Reviews Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {reviews.map((r) => (
          <div
            key={r.id}
            className="bg-white border border-slate-200/80 rounded-2xl p-5 flex flex-col justify-between hover:shadow-md hover:border-blue-200 transition-all duration-200 space-y-4"
          >
            <div className="space-y-3">
              {/* Stars & Verified */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-0.5 text-amber-400">
                  {[...Array(r.rating)].map((_, i) => (
                    <Star
                      key={i}
                      className="w-3.5 h-3.5 fill-amber-400 text-amber-400"
                    />
                  ))}
                </div>
                {r.verified && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200">
                    <ShieldCheck className="w-3 h-3 text-emerald-600" />
                    Verified
                  </span>
                )}
              </div>

              {/* Title & Comment */}
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                  &ldquo;{r.title}&rdquo;
                </h4>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed line-clamp-3">
                  {r.comment}
                </p>
              </div>
            </div>

            {/* Author Footer */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <div>
                <div className="font-black text-slate-800 text-[11px]">
                  {r.author}
                </div>
                <div className="text-[10px] text-slate-400">{r.city}</div>
              </div>
              <span className="text-[10px] text-slate-400 font-medium">
                {r.date}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
