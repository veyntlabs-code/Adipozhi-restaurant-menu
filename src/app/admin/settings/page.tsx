"use client";

import { useEffect, useState, useRef } from "react";
import { Loader2, Save, Upload, Copy, ExternalLink, ImageIcon } from "lucide-react";
import Image from "next/image";
import toast from "react-hot-toast";
import { slugify } from "@/lib/slugify";
import type { IRestaurant } from "@/types";

export default function SettingsPage() {
  const [, setRestaurant] = useState<IRestaurant | null>(null);
  const [form, setForm] = useState({
    name: "",
    slug: "",
    logo: "",
    description: "",
    phone: "",
    address: "",
    parkingInfo: "",
    openingHours: "",
    currency: "₹",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL || (typeof window !== "undefined" ? window.location.origin : "");
  const publicUrl = form.slug ? `${appUrl}/menu/${form.slug}` : "";

  useEffect(() => {
    fetch("/api/admin/restaurant")
      .then((r) => r.json())
      .then((data) => {
        if (data.success) {
          setRestaurant(data.data);
          setForm({
            name: data.data.name || "",
            slug: data.data.slug || "",
            logo: data.data.logo || "",
            description: data.data.description || "",
            phone: data.data.phone || "",
            address: data.data.address || "",
            parkingInfo: data.data.parkingInfo || "",
            openingHours: data.data.openingHours || "",
            currency: data.data.currency || "₹",
          });
        }
        setLoading(false);
      });
  }, []);

  const handleNameChange = (name: string) => {
    setForm((f) => ({ ...f, name, slug: slugify(name) }));
  };

  const handleLogoUpload = async (file: File) => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      setForm((f) => ({ ...f, logo: data.data.url }));
      toast.success("Logo uploaded!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error("Restaurant name is required");
    if (!form.slug.trim()) return toast.error("Slug is required");

    setSaving(true);
    try {
      const res = await fetch("/api/admin/restaurant", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      setRestaurant(data.data);
      setForm((f) => ({ ...f, slug: data.data.slug }));
      toast.success("Settings saved!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(publicUrl);
      toast.success("URL copied!");
    } catch {
      toast.error("Failed to copy");
    }
  };

  if (loading) {
    return (
      <div className="p-6 lg:p-8 flex items-center justify-center min-h-[60vh]">
        <Loader2 size={32} className="animate-spin text-[#de2b2b]" />
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      <div className="mb-6">
        <p className="text-[11px] font-bold uppercase tracking-widest text-[#de2b2b] mb-1">
          Brand Configuration
        </p>
        <h1
          className="text-2xl sm:text-3xl font-bold text-[#1a1a1a]"
          style={{ fontFamily: "var(--font-serif), Georgia, serif" }}
        >
          Restaurant Settings
        </h1>
        <p className="text-[#1a1a1a]/60 text-sm mt-1">
          Update restaurant profile, contact info, and public catalog settings
        </p>
      </div>

      <div className="max-w-2xl">
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Logo Upload */}
          <div className="bg-white border border-[#1a1a1a]/10 rounded-2xl p-5 shadow-sm">
            <h3
              className="text-base font-bold text-[#1a1a1a] mb-4"
              style={{ fontFamily: "var(--font-serif), Georgia, serif" }}
            >
              Restaurant Logo
            </h3>
            <div className="flex items-center gap-4">
              <div
                className="w-24 h-20 rounded-2xl border border-[#1a1a1a]/15 flex items-center justify-center overflow-hidden cursor-pointer hover:border-[#de2b2b]/50 transition-colors bg-[#1a1414]"
                onClick={() => fileRef.current?.click()}
              >
                {form.logo ? (
                  <Image
                    src={form.logo}
                    alt="Logo"
                    width={96}
                    height={80}
                    className={`w-full h-full ${
                      form.logo === "/adipozhi-logo.png" ? "object-contain p-2" : "object-cover"
                    }`}
                  />
                ) : (
                  <ImageIcon size={28} className="text-[#f8efdc]/40" />
                )}
              </div>
              <div>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleLogoUpload(f);
                  }}
                />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#faf5ea] border border-[#1a1a1a]/15 text-xs font-bold uppercase tracking-wider text-[#1a1a1a] hover:border-[#de2b2b]/40 hover:text-[#de2b2b] transition-all disabled:opacity-50 cursor-pointer"
                >
                  {uploading ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
                  {uploading ? "Uploading..." : "Upload Logo"}
                </button>
                <p className="text-xs text-[#1a1a1a]/50 mt-1.5">
                  PNG, JPG, WebP · Transparent wordmark recommended for dark banners
                </p>
              </div>
            </div>
          </div>

          {/* Basic Info */}
          <div className="bg-white border border-[#1a1a1a]/10 rounded-2xl p-5 sm:p-6 space-y-4 shadow-sm">
            <h3
              className="text-base font-bold text-[#1a1a1a]"
              style={{ fontFamily: "var(--font-serif), Georgia, serif" }}
            >
              Profile &amp; Contact Details
            </h3>

            <div>
              <label className="block text-[11px] font-bold text-[#1a1a1a]/65 uppercase tracking-wider mb-1.5">
                Restaurant Name <span className="text-[#de2b2b]">*</span>
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="Adipozhi Restaurant"
                className="w-full px-4 py-2.5 rounded-xl bg-[#faf5ea] border border-[#1a1a1a]/12 text-[#1a1a1a] placeholder:text-[#1a1a1a]/35 focus:outline-none focus:border-[#de2b2b] focus:bg-white transition-all text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#1a1a1a]/65 uppercase tracking-wider mb-1.5">
                URL Slug <span className="text-[#de2b2b]">*</span>
              </label>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-[#1a1a1a]/50 whitespace-nowrap">/menu/</span>
                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) => setForm((f) => ({ ...f, slug: slugify(e.target.value) }))}
                  placeholder="adipozhi"
                  className="flex-1 px-4 py-2.5 rounded-xl bg-[#faf5ea] border border-[#1a1a1a]/12 text-[#1a1a1a] placeholder:text-[#1a1a1a]/35 focus:outline-none focus:border-[#de2b2b] focus:bg-white transition-all text-sm font-mono"
                  required
                />
              </div>
              <p className="text-xs text-[#1a1a1a]/50 mt-1">
                Only lowercase letters, numbers, and hyphens
              </p>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#1a1a1a]/65 uppercase tracking-wider mb-1.5">
                Description
              </label>
              <textarea
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                rows={3}
                placeholder="Tell customers about your restaurant..."
                className="w-full px-4 py-2.5 rounded-xl bg-[#faf5ea] border border-[#1a1a1a]/12 text-[#1a1a1a] placeholder:text-[#1a1a1a]/35 focus:outline-none focus:border-[#de2b2b] focus:bg-white transition-all text-sm resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-[#1a1a1a]/65 uppercase tracking-wider mb-1.5">
                  Phone
                </label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  placeholder="095851 54254"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#faf5ea] border border-[#1a1a1a]/12 text-[#1a1a1a] placeholder:text-[#1a1a1a]/35 focus:outline-none focus:border-[#de2b2b] focus:bg-white transition-all text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#1a1a1a]/65 uppercase tracking-wider mb-1.5">
                  Currency Symbol
                </label>
                <input
                  type="text"
                  value={form.currency}
                  onChange={(e) => setForm((f) => ({ ...f, currency: e.target.value }))}
                  placeholder="₹"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#faf5ea] border border-[#1a1a1a]/12 text-[#1a1a1a] placeholder:text-[#1a1a1a]/35 focus:outline-none focus:border-[#de2b2b] focus:bg-white transition-all text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#1a1a1a]/65 uppercase tracking-wider mb-1.5">
                Address
              </label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                placeholder="Bus stand Entrance Arch, Monday Market, Tamil Nadu 629802"
                className="w-full px-4 py-2.5 rounded-xl bg-[#faf5ea] border border-[#1a1a1a]/12 text-[#1a1a1a] placeholder:text-[#1a1a1a]/35 focus:outline-none focus:border-[#de2b2b] focus:bg-white transition-all text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-[#1a1a1a]/65 uppercase tracking-wider mb-1.5">
                  Opening Hours
                </label>
                <input
                  type="text"
                  value={form.openingHours}
                  onChange={(e) => setForm((f) => ({ ...f, openingHours: e.target.value }))}
                  placeholder="Open Daily 11:00 AM – 11:00 PM"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#faf5ea] border border-[#1a1a1a]/12 text-[#1a1a1a] placeholder:text-[#1a1a1a]/35 focus:outline-none focus:border-[#de2b2b] focus:bg-white transition-all text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#1a1a1a]/65 uppercase tracking-wider mb-1.5">
                  Parking Note
                </label>
                <input
                  type="text"
                  value={form.parkingInfo}
                  onChange={(e) => setForm((f) => ({ ...f, parkingInfo: e.target.value }))}
                  placeholder="Ample parking for cars & two-wheelers"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#faf5ea] border border-[#1a1a1a]/12 text-[#1a1a1a] placeholder:text-[#1a1a1a]/35 focus:outline-none focus:border-[#de2b2b] focus:bg-white transition-all text-sm"
                />
              </div>
            </div>
          </div>

          {/* Public URL Display */}
          {publicUrl && (
            <div className="bg-white border border-[#1a1a1a]/10 rounded-2xl p-5 shadow-sm">
              <h3
                className="text-base font-bold text-[#1a1a1a] mb-3"
                style={{ fontFamily: "var(--font-serif), Georgia, serif" }}
              >
                Public Catalog URL
              </h3>
              <div className="flex items-center gap-2 p-3 bg-[#faf5ea] rounded-xl border border-[#1a1a1a]/10">
                <p className="flex-1 text-xs text-[#de2b2b] font-mono font-semibold break-all">
                  {publicUrl}
                </p>
              </div>
              <div className="flex gap-2.5 mt-3">
                <button
                  type="button"
                  onClick={handleCopyUrl}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#faf5ea] border border-[#1a1a1a]/12 text-xs font-bold uppercase tracking-wider text-[#1a1a1a] hover:border-[#de2b2b]/40 hover:text-[#de2b2b] transition-all cursor-pointer"
                >
                  <Copy size={14} /> Copy URL
                </button>
                <a
                  href={publicUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#faf5ea] border border-[#1a1a1a]/12 text-xs font-bold uppercase tracking-wider text-[#1a1a1a] hover:border-[#de2b2b]/40 hover:text-[#de2b2b] transition-all"
                >
                  <ExternalLink size={14} /> Open Catalog
                </a>
              </div>
            </div>
          )}

          {/* Save */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 px-6 py-3 rounded-full bg-[#de2b2b] hover:bg-[#b91c1c] text-[#f8efdc] font-bold text-xs uppercase tracking-wider transition-all disabled:opacity-50 shadow-lg shadow-[#de2b2b]/25 cursor-pointer"
            >
              {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              {saving ? "Saving..." : "Save Settings"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
