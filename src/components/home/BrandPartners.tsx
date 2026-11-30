"use client";

import React from "react";
import { Award, CheckCircle2 } from "lucide-react";

const brands = [
  { name: "Apple", tagline: "Authorized Reseller" },
  { name: "Sony", tagline: "Official Flagship" },
  { name: "Nike", tagline: "Sportswear Partner" },
  { name: "Dyson", tagline: "Certified Retailer" },
  { name: "Breville", tagline: "Premium Culinary" },
  { name: "Logitech", tagline: "Workstation Pro" },
  { name: "Garmin", tagline: "GPS & Sports" },
  { name: "Anker", tagline: "Power Innovations" },
  { name: "Razer", tagline: "Esports Hardware" },
  { name: "Keychron", tagline: "Mechanical Keyboards" },
];

export default function BrandPartners() {
  return (
    <section className="w-full bg-slate-50 border border-slate-200/80 rounded-3xl p-6 sm:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200/80">
        <div className="flex items-center gap-2.5">
          <span className="p-2 bg-blue-50 text-blue-600 rounded-xl border border-blue-200/60 shadow-2xs">
            <Award className="w-5 h-5" />
          </span>
          <div>
            <h3 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
              Official Authorized Brand Partners
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              100% certified genuine stock backed by direct manufacturer warranties & global servicing.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200/80">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>ISO 9001 Certified Global Distributor</span>
        </div>
      </div>

      {/* Brand Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 sm:gap-4">
        {brands.map((brand) => (
          <div
            key={brand.name}
            className="bg-white border border-slate-200/80 hover:border-blue-300 rounded-2xl p-4 flex flex-col items-center justify-center text-center transition-all duration-200 hover:shadow-xs group cursor-pointer"
          >
            <span className="text-base sm:text-lg font-black text-slate-800 tracking-tight group-hover:text-blue-600 transition-colors">
              {brand.name}
            </span>
            <span className="text-[10px] font-bold text-slate-400 mt-0.5 uppercase tracking-wider group-hover:text-slate-600">
              {brand.tagline}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
