"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sparkles, ShieldCheck, Zap } from "lucide-react";

export default function PromoBanners() {
  return (
    <section className="w-full">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Banner 1: Audio & Tech */}
        <div className="group relative rounded-3xl overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 text-white p-7 flex flex-col justify-between border border-slate-800 shadow-md min-h-[260px] transition-all duration-300 hover:shadow-xl hover:border-blue-500/50">
          <div className="relative z-10 space-y-2 max-w-[65%]">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30 text-[10px] font-black uppercase tracking-wider">
              <Sparkles className="w-3 h-3 text-blue-400" />
              Flagship Acoustics
            </span>
            <h3 className="text-xl font-black text-white leading-tight">
              Spatial Sound & Hi-Res Audio.
            </h3>
            <p className="text-xs text-slate-300 line-clamp-2">
              Save up to 35% on certified Sony, Apple & Bose premium headphones.
            </p>
          </div>

          <div className="relative z-10 pt-4">
            <Link
              href="#products"
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl transition shadow-md group/btn"
            >
              <span>Explore Audio</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
            </Link>
          </div>

          {/* Background Product Image */}
          <div className="absolute -right-4 -bottom-4 w-44 h-44 opacity-80 group-hover:scale-105 group-hover:opacity-100 transition-all duration-500 pointer-events-none">
            <Image
              src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=400&q=80"
              alt="Headphones"
              fill
              className="object-contain"
            />
          </div>
        </div>

        {/* Banner 2: Modern Lifestyle & Living */}
        <div className="group relative rounded-3xl overflow-hidden bg-gradient-to-br from-amber-950 via-stone-900 to-slate-900 text-white p-7 flex flex-col justify-between border border-amber-900/30 shadow-md min-h-[260px] transition-all duration-300 hover:shadow-xl hover:border-amber-500/50">
          <div className="relative z-10 space-y-2 max-w-[65%]">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30 text-[10px] font-black uppercase tracking-wider">
              <ShieldCheck className="w-3 h-3 text-amber-400" />
              Living Collection
            </span>
            <h3 className="text-xl font-black text-white leading-tight">
              Minimalist Home & Barista Gear.
            </h3>
            <p className="text-xs text-stone-300 line-clamp-2">
              Automatic espresso, ergonomic seating, and designer interior accents.
            </p>
          </div>

          <div className="relative z-10 pt-4">
            <Link
              href="#products"
              className="inline-flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold rounded-xl transition shadow-md group/btn"
            >
              <span>Shop Living</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
            </Link>
          </div>

          {/* Background Product Image */}
          <div className="absolute -right-4 -bottom-4 w-44 h-44 opacity-80 group-hover:scale-105 group-hover:opacity-100 transition-all duration-500 pointer-events-none">
            <Image
              src="https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=400&q=80"
              alt="Coffee Machine"
              fill
              className="object-contain"
            />
          </div>
        </div>

        {/* Banner 3: Active Gear & Tech */}
        <div className="group relative rounded-3xl overflow-hidden bg-gradient-to-br from-emerald-950 via-slate-900 to-teal-950 text-white p-7 flex flex-col justify-between border border-emerald-900/30 shadow-md min-h-[260px] transition-all duration-300 hover:shadow-xl hover:border-emerald-500/50">
          <div className="relative z-10 space-y-2 max-w-[65%]">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[10px] font-black uppercase tracking-wider">
              <Zap className="w-3 h-3 text-emerald-400" />
              Spring Movement
            </span>
            <h3 className="text-xl font-black text-white leading-tight">
              Performance Kicks & Smart GPS.
            </h3>
            <p className="text-xs text-emerald-200/80 line-clamp-2">
              Engineered for runners, athletes, and daily active lifestyles.
            </p>
          </div>

          <div className="relative z-10 pt-4">
            <Link
              href="#products"
              className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition shadow-md group/btn"
            >
              <span>Explore Athletics</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
            </Link>
          </div>

          {/* Background Product Image */}
          <div className="absolute -right-4 -bottom-4 w-44 h-44 opacity-80 group-hover:scale-105 group-hover:opacity-100 transition-all duration-500 pointer-events-none">
            <Image
              src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=400&q=80"
              alt="Athletic Shoes"
              fill
              className="object-contain"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
