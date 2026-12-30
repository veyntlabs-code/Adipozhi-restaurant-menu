"use client";

import {
  X,
  Upload,
  Loader2,
  ChevronDown,
  Flame,
  Star,
  CheckCircle2,
  Camera,
} from "lucide-react";
import Image from "next/image";
import { useState, useRef, useEffect } from "react";
import toast from "react-hot-toast";
import { parseMenuPrice } from "@/lib/formatPrice";
import type { ICategory, IMenuItem } from "@/types";

interface Props {
  categories: ICategory[];
  item?: IMenuItem | null;
  onClose: () => void;
  onSave: () => void;
}

export default function MenuItemForm({ categories, item, onClose, onSave }: Props) {
  const [form, setForm] = useState({
    name: item?.name || "",
    description: item?.description || "",
    categoryId:
      (typeof item?.categoryId === "object"
        ? (item.categoryId as ICategory)._id
        : item?.categoryId) || "",
    price: item?.price?.toString() || "",
    image: item?.image || "",
    foodType: item?.foodType || "VEG",
    isSpicy: item?.isSpicy || false,
    isFeatured: item?.isFeatured || false,
    isAvailable: item?.isAvailable !== false,
    displayOrder: item?.displayOrder?.toString() || "0",
  });

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose]);

  const handleUpload = async (file: File) => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      setForm((f) => ({ ...f, image: data.data.url }));
      toast.success("Image uploaded!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error("Item name is required");
    if (!form.categoryId) return toast.error("Please select a category");
    const parsedPrice = parseMenuPrice(form.price);
    if (parsedPrice === null) {
      return toast.error("Valid price is required (e.g. 150, 140/250/480, or Seasonal Price)");
    }

    setSaving(true);
    try {
      const url = item ? `/api/admin/menu/${item._id}` : "/api/admin/menu";
      const method = item ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          price: parsedPrice,
          displayOrder: Number(form.displayOrder),
        }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      toast.success(item ? "Item updated!" : "Item created!");
      onSave();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save item");
    } finally {
      setSaving(false);
    }
  };

  const previewImage =
    form.image && form.image !== "/adipozhi-logo.png" ? form.image : "/adipozhi-rose-logo.jpg";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#140a0a]/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[#fffcf7] border border-[#1a1a1a]/10 rounded-3xl shadow-2xl max-h-[90vh] flex flex-col animate-fade-in overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#f8efdc] border-b border-[#1a1a1a]/10">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#de2b2b]">
              Menu Catalog
            </p>
            <h2
              className="text-xl font-bold text-[#1a1a1a]"
              style={{ fontFamily: "var(--font-serif), Georgia, serif" }}
            >
              {item ? "Edit Menu Item" : "Add Menu Item"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 flex items-center justify-center rounded-full bg-white/80 hover:bg-[#de2b2b] text-[#1a1a1a]/70 hover:text-white border border-[#1a1a1a]/10 transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <form
          id="menu-item-form"
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto px-6 py-5 space-y-5 admin-scrollbar"
        >
          {/* Image upload */}
          <div className="bg-[#f8efdc]/55 border border-[#1a1a1a]/10 rounded-2xl p-4">
            <label className="block text-[11px] font-bold text-[#1a1a1a]/65 uppercase tracking-wider mb-2.5">
              Dish Photography
            </label>
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
              <div
                className="relative w-24 h-24 rounded-2xl border border-[#1a1a1a]/15 overflow-hidden flex-shrink-0 cursor-pointer group shadow-sm bg-white"
                onClick={() => fileRef.current?.click()}
              >
                <Image
                  src={previewImage}
                  alt="Preview"
                  width={96}
                  height={96}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                  <Camera size={20} />
                </div>
              </div>
              <div className="flex-1 w-full">
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleUpload(file);
                  }}
                />
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileRef.current?.click()}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#1a1a1a]/15 text-sm font-semibold text-[#1a1a1a] hover:border-[#de2b2b]/50 hover:text-[#de2b2b] transition-all disabled:opacity-50 shadow-xs cursor-pointer"
                >
                  {uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                  {uploading ? "Uploading..." : "Upload Dish Image"}
                </button>
                <p className="text-[11px] text-[#1a1a1a]/50 mt-1.5">
                  JPEG, PNG, WebP · Max 5MB · Defaults to Adipozhi Rose Logo if left blank
                </p>
                <input
                  type="text"
                  value={form.image}
                  onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
                  placeholder="Or paste image path / URL..."
                  className="mt-2 w-full px-3 py-1.5 rounded-lg bg-white border border-[#1a1a1a]/12 text-xs text-[#1a1a1a] placeholder:text-[#1a1a1a]/35 focus:outline-none focus:border-[#de2b2b]"
                />
              </div>
            </div>
          </div>

          {/* Name */}
          <div>
            <label className="block text-[11px] font-bold text-[#1a1a1a]/65 uppercase tracking-wider mb-1.5">
              Item Name <span className="text-[#de2b2b]">*</span>
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Chicken Dum Briyani"
              className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#1a1a1a]/15 text-[#1a1a1a] placeholder:text-[#1a1a1a]/35 focus:outline-none focus:border-[#de2b2b] focus:ring-2 focus:ring-[#de2b2b]/12 transition-all text-sm shadow-xs"
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-[11px] font-bold text-[#1a1a1a]/65 uppercase tracking-wider mb-1.5">
              Description
            </label>
            <textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Describe ingredients, portion, or preparation style..."
              rows={2}
              className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#1a1a1a]/15 text-[#1a1a1a] placeholder:text-[#1a1a1a]/35 focus:outline-none focus:border-[#de2b2b] focus:ring-2 focus:ring-[#de2b2b]/12 transition-all text-sm resize-none shadow-xs"
            />
          </div>

          {/* Category + Price row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold text-[#1a1a1a]/65 uppercase tracking-wider mb-1.5">
                Category <span className="text-[#de2b2b]">*</span>
              </label>
              <div className="relative">
                <select
                  value={form.categoryId}
                  onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))}
                  className="w-full appearance-none pl-4 pr-10 py-2.5 rounded-xl bg-white border border-[#1a1a1a]/15 text-[#1a1a1a] focus:outline-none focus:border-[#de2b2b] focus:ring-2 focus:ring-[#de2b2b]/12 transition-all text-sm shadow-xs cursor-pointer"
                  required
                >
                  <option value="">Select category</option>
                  {categories.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={16}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#1a1a1a]/45 pointer-events-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#1a1a1a]/65 uppercase tracking-wider mb-1.5">
                Price (INR) <span className="text-[#de2b2b]">*</span>
              </label>
              <input
                type="text"
                value={form.price}
                onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                placeholder="e.g. 150, 140/250/480, or Seasonal Price"
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#1a1a1a]/15 text-[#1a1a1a] placeholder:text-[#1a1a1a]/35 focus:outline-none focus:border-[#de2b2b] focus:ring-2 focus:ring-[#de2b2b]/12 transition-all text-sm font-semibold shadow-xs"
                required
              />
            </div>
          </div>

          {/* Food Type */}
          <div>
            <label className="block text-[11px] font-bold text-[#1a1a1a]/65 uppercase tracking-wider mb-2">
              Dietary Category <span className="text-[#de2b2b]">*</span>
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {[
                {
                  id: "VEG",
                  label: "Pure Veg",
                  borderMark: "border-green-600",
                  dotMark: "bg-green-600",
                  activeStyle: "bg-emerald-50 border-emerald-600 text-emerald-800 shadow-xs",
                },
                {
                  id: "NON_VEG",
                  label: "Non-Veg",
                  borderMark: "border-red-600",
                  dotMark: "bg-red-600",
                  activeStyle: "bg-red-50 border-[#de2b2b] text-[#de2b2b] shadow-xs",
                },
                {
                  id: "EGG",
                  label: "Egg",
                  borderMark: "border-amber-500",
                  dotMark: "bg-amber-500",
                  activeStyle: "bg-amber-50 border-amber-500 text-amber-800 shadow-xs",
                },
              ].map((ft) => (
                <button
                  key={ft.id}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, foodType: ft.id }))}
                  className={`px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    form.foodType === ft.id
                      ? ft.activeStyle
                      : "bg-white border-[#1a1a1a]/12 text-[#1a1a1a]/65 hover:border-[#1a1a1a]/30 hover:text-[#1a1a1a]"
                  }`}
                >
                  <span
                    className={`w-3.5 h-3.5 border-2 rounded-sm flex items-center justify-center shrink-0 ${ft.borderMark}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${ft.dotMark}`} />
                  </span>
                  <span>{ft.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Toggles */}
          <div>
            <label className="block text-[11px] font-bold text-[#1a1a1a]/65 uppercase tracking-wider mb-2">
              Highlights &amp; Status
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => setForm((f) => ({ ...f, isSpicy: !f.isSpicy }))}
                className={`px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  form.isSpicy
                    ? "bg-red-50 border-[#de2b2b] text-[#de2b2b] shadow-xs"
                    : "bg-white border-[#1a1a1a]/12 text-[#1a1a1a]/60 hover:border-[#1a1a1a]/30"
                }`}
              >
                <Flame size={15} className={form.isSpicy ? "fill-[#de2b2b]" : ""} />
                <span>Spicy</span>
              </button>

              <button
                type="button"
                onClick={() => setForm((f) => ({ ...f, isFeatured: !f.isFeatured }))}
                className={`px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  form.isFeatured
                    ? "bg-amber-50 border-amber-500 text-amber-800 shadow-xs"
                    : "bg-white border-[#1a1a1a]/12 text-[#1a1a1a]/60 hover:border-[#1a1a1a]/30"
                }`}
              >
                <Star size={15} className={form.isFeatured ? "fill-amber-500 text-amber-500" : ""} />
                <span>Featured</span>
              </button>

              <button
                type="button"
                onClick={() => setForm((f) => ({ ...f, isAvailable: !f.isAvailable }))}
                className={`px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  form.isAvailable
                    ? "bg-emerald-50 border-emerald-600 text-emerald-800 shadow-xs"
                    : "bg-white border-[#1a1a1a]/12 text-[#1a1a1a]/60 hover:border-[#1a1a1a]/30"
                }`}
              >
                <CheckCircle2 size={15} />
                <span>{form.isAvailable ? "Available" : "Hidden"}</span>
              </button>
            </div>
          </div>
        </form>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 bg-[#f8efdc] border-t border-[#1a1a1a]/10">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-full bg-white border border-[#1a1a1a]/15 text-[#1a1a1a]/75 hover:text-[#1a1a1a] hover:bg-[#faf5ea] text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="menu-item-form"
            disabled={saving}
            className="px-6 py-2.5 rounded-full bg-[#de2b2b] hover:bg-[#b91c1c] text-[#f8efdc] text-xs font-bold uppercase tracking-wider transition-all disabled:opacity-50 flex items-center gap-2 shadow-md shadow-[#de2b2b]/25 cursor-pointer active:scale-[0.98]"
          >
            {saving && <Loader2 size={15} className="animate-spin" />}
            <span>{saving ? "Saving..." : item ? "Update Item" : "Add Item"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
