"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, Loader2, ArrowRight, Lock, Mail } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

export default function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      toast.error("Please enter your email and password");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      toast.success(`Welcome back, ${data.data.name}!`);
      const params = new URLSearchParams(window.location.search);
      const redirectParam = params.get("redirect");
      const target =
        redirectParam && redirectParam.startsWith("/admin") && redirectParam !== "/admin/login"
          ? redirectParam
          : "/admin/dashboard";
      setTimeout(() => {
        window.location.assign(target);
      }, 250);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Login failed");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 overflow-hidden bg-[#1a1414]">
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: "#1a1414",
            color: "#f8efdc",
            border: "1px solid rgba(255,255,255,0.15)",
            borderRadius: "14px",
          },
        }}
      />

      {/* Atmospheric Rose Background */}
      <div className="absolute inset-0 z-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/menu-bg.jpg"
          alt="Adipozhi Backdrop"
          className="w-full h-full object-cover scale-105 opacity-45 blur-[2px]"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#140a0a]/90 via-[#1a1212]/80 to-[#7c2627]/75" />
      </div>

      <div className="w-full max-w-md relative z-10 animate-fade-in">
        {/* Floating Brand Logo */}
        <div className="text-center mb-7">
          <div className="w-56 sm:w-64 mx-auto mb-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/adipozhi-logo.png"
              alt="Adipozhi Restaurant"
              className="w-full h-auto object-contain filter drop-shadow-[0_8px_20px_rgba(0,0,0,0.65)]"
            />
          </div>
          <p className="text-xs uppercase tracking-[0.25em] text-[#f8efdc]/75 font-semibold">
            Family Restaurant · Admin Portal
          </p>
        </div>

        {/* Cream Luxury Card */}
        <div className="bg-[#f8efdc] border border-white/25 rounded-3xl p-6 sm:p-8 shadow-2xl">
          <div className="mb-6 text-center">
            <h1
              className="text-2xl font-bold text-[#1a1a1a]"
              style={{ fontFamily: "var(--font-serif), Georgia, serif" }}
            >
              Sign In
            </h1>
            <p className="text-xs sm:text-sm text-[#1a1a1a]/60 mt-1">
              Manage your menu catalog, pricing &amp; QR code
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" suppressHydrationWarning>
            <div suppressHydrationWarning>
              <label
                htmlFor="email"
                className="block text-[11px] font-bold text-[#1a1a1a]/70 uppercase tracking-wider mb-1.5"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#1a1a1a]/40"
                />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="adipozhirestaurant@gmail.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white border border-[#1a1a1a]/15 text-[#1a1a1a] placeholder:text-[#1a1a1a]/35 focus:outline-none focus:border-[#de2b2b] focus:ring-2 focus:ring-[#de2b2b]/15 transition-all text-sm shadow-sm"
                />
              </div>
            </div>

            <div suppressHydrationWarning>
              <label
                htmlFor="password"
                className="block text-[11px] font-bold text-[#1a1a1a]/70 uppercase tracking-wider mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#1a1a1a]/40"
                />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={form.password}
                  onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-12 py-3 rounded-xl bg-white border border-[#1a1a1a]/15 text-[#1a1a1a] placeholder:text-[#1a1a1a]/35 focus:outline-none focus:border-[#de2b2b] focus:ring-2 focus:ring-[#de2b2b]/15 transition-all text-sm shadow-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#1a1a1a]/45 hover:text-[#1a1a1a] transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              id="login-btn"
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-full bg-[#de2b2b] hover:bg-[#b91c1c] text-[#f8efdc] font-bold text-sm uppercase tracking-wider transition-all disabled:opacity-50 flex items-center justify-center gap-2 mt-3 shadow-lg shadow-[#de2b2b]/25 cursor-pointer active:scale-[0.99]"
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : null}
              <span>{loading ? "Signing in..." : "Sign In to Studio"}</span>
              {!loading && <ArrowRight size={16} />}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-[#1a1a1a]/10 text-center">
            <Link
              href="/menu/adipozhi"
              className="text-xs font-semibold text-[#7c2627] hover:text-[#de2b2b] transition-colors inline-flex items-center gap-1"
            >
              <span>View Public Digital Menu</span>
              <ArrowRight size={12} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
