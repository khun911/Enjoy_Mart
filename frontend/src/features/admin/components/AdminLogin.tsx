"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Eye, EyeOff, Lock, X } from "lucide-react";
import { Button, Field, inputClass } from "./ui";
import { useAdmin } from "./session";

export default function AdminLogin({ onClose }: { onClose?: () => void }) {
  const { signIn, notice } = useAdmin();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError("");
    try {
      await signIn(email.trim(), password);
    } catch (err) {
      setError((err as Error).message);
      setPassword("");
    } finally {
      setIsSubmitting(false);
    }
  };

  const message = error || notice;

  return (
    <div className="flex min-h-full w-full flex-1 items-center justify-center bg-[#f3f4f8] p-4">
      <div className="w-full max-w-sm space-y-5">
        <div className="flex items-center justify-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-700 via-blue-600 to-indigo-500 text-lg font-extrabold text-white shadow-md shadow-blue-500/25">
            E
          </div>
          <div>
            <span className="block text-xl font-extrabold leading-none tracking-tight text-slate-900">
              ENJOY<span className="text-blue-600">-MART</span>
            </span>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Store admin
            </span>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm"
        >
          <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
            <Lock className="h-4 w-4 text-blue-600" />
            Sign in to continue
          </div>

          {message && (
            <p
              role="alert"
              className={`rounded-xl border px-3 py-2 text-xs font-semibold ${
                error
                  ? "border-rose-200 bg-rose-50 text-rose-700"
                  : "border-amber-200 bg-amber-50 text-amber-900"
              }`}
            >
              {message}
            </p>
          )}

          <Field label="Email">
            <input
              type="email"
              required
              autoFocus
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className={inputClass}
            />
          </Field>

          <Field label="Password">
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className={`${inputClass} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((shown) => !shown)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded p-1 text-slate-400 hover:text-slate-700"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </Field>

          <Button type="submit" variant="primary" loading={isSubmitting} className="w-full py-2.5">
            Sign in
          </Button>
        </form>

        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            className="mx-auto flex cursor-pointer items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-blue-600"
          >
            <X className="h-3.5 w-3.5" /> Close
          </button>
        ) : (
          <Link
            href="/"
            className="mx-auto flex w-fit items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-blue-600"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to the store
          </Link>
        )}
      </div>
    </div>
  );
}
