"use client";

import React, { useState } from "react";
import { apiFetch } from "@/shared/lib/api";
import { Mail, CheckCircle2, Sparkles, Shield, Gift, ArrowRight } from "lucide-react";

export default function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || isSending) return;
    setIsSending(true);
    setError("");
    try {
      await apiFetch("/newsletter", { body: { email } });
      setSubscribed(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <section className="w-full">
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-blue-900 via-indigo-950 to-slate-950 text-white p-8 sm:p-12 border border-blue-800/40 shadow-xl">
        {/* Ambient radial blur */}
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-2xl space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30 text-xs font-black uppercase tracking-wider">
            <Gift className="w-3.5 h-3.5 text-blue-400" />
            VIP Shopper Privileges
          </span>

          <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight leading-tight">
            Join the Enjoy-Mart VIP Club & Save $15 on Your First Order.
          </h2>

          <p className="text-xs sm:text-sm text-blue-100/80 leading-relaxed">
            Get instant access to private drops, secret member discounts, 2-year extended warranty registration, and same-day priority dispatch notices.
          </p>

          {/* Form */}
          {subscribed ? (
            <div className="p-4 bg-emerald-500/20 border border-emerald-400/40 rounded-2xl flex items-center gap-3 text-emerald-200 text-xs sm:text-sm font-bold animate-in fade-in duration-200">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>
                Welcome to the VIP Club! Your email is on the list.
              </span>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="flex flex-col sm:flex-row items-stretch gap-2.5 pt-2 max-w-lg"
            >
              <div className="relative flex-1">
                <input
                  type="email"
                  required
                  placeholder="Enter your email address..."
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white/10 hover:bg-white/15 focus:bg-white/20 border border-white/20 rounded-2xl py-3 pl-10 pr-4 text-xs sm:text-sm text-white placeholder:text-blue-200/60 focus:outline-none focus:border-blue-400 backdrop-blur-md transition"
                />
                <Mail className="w-4 h-4 text-blue-300 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>

              <button
                type="submit"
                disabled={isSending}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-bold rounded-2xl transition shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 cursor-pointer shrink-0"
              >
                <span>{isSending ? "Sending..." : "Claim $15 Off"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {error && (
            <p role="alert" className="text-xs font-bold text-rose-300">
              {error}
            </p>
          )}

          {/* Trust bullets */}
          <div className="flex flex-wrap items-center gap-4 pt-3 text-[11px] text-blue-200/70 font-medium">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3 h-3 text-blue-400" /> No spam guarantee
            </span>
            <span className="flex items-center gap-1.5">
              <Shield className="w-3 h-3 text-emerald-400" /> One-click unsubscribe
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3 h-3 text-blue-400" /> 256-bit encrypted
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
