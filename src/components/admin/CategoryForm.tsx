"use client";

import { X, Loader2, Upload, Camera } from "lucide-react";
import Image from "next/image";
import { useState, useRef, useEffect } from "react";
import toast from "react-hot-toast";
import type { ICategory } from "@/types";

interface Props {
  category?: ICategory | null;
  onClose: () => void;
  onSave: () => void;
}

export default function CategoryForm({ category, onClose, onSave }: Props) {
  const [form, setForm] = useState({
    name: category?.name || "",
    description: category?.description || "",
    image: category?.image || "",
    displayOrder: category?.displayOrder?.toString() || "0",
    isActive: category?.isActive !== false,
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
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
    if (!form.name.trim()) return toast.error("Category name is required");

    setSaving(true);
    try {
      const url = category ? `/api/admin/categories/${category._id}` : "/api/admin/categories";
      const method = category ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, displayOrder: Number(form.displayOrder) }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      toast.success(category ? "Category updated!" : "Category created!");
      onSave();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save category");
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
        className="w-full max-w-md bg-[#fffcf7] border border-[#1a1a1a]/10 rounded-3xl shadow-2xl animate-fade-in max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 bg-[#f8efdc] border-b border-[#1a1a1a]/10">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#de2b2b]">
              Menu Section
            </p>
            <h2
              className="text-xl font-bold text-[#1a1a1a]"
              style={{ fontFamily: "var(--font-serif), Georgia, serif" }}
            >
              {category ? "Edit Category" : "Add Category"}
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

        <form
          id="category-form"
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto px-6 py-5 space-y-4 admin-scrollbar"
        >
          {/* Image upload */}
          <div className="bg-[#f8efdc]/55 border border-[#1a1a1a]/10 rounded-2xl p-4">
            <label className="block text-[11px] font-bold text-[#1a1a1a]/65 uppercase tracking-wider mb-2.5">
              Category Image
            </label>
            <div className="flex gap-3.5 items-center">
              <div
                className="relative w-20 h-20 rounded-2xl border border-[#1a1a1a]/15 overflow-hidden flex-shrink-0 cursor-pointer group shadow-xs bg-white"
                onClick={() => fileRef.current?.click()}
              >
                <Image
                  src={previewImage}
                  alt="Preview"
                  width={80}
                  height={80}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                  <Camera size={18} />
                </div>
              </div>
              <div className="flex-1">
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
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#1a1a1a]/15 text-xs font-semibold text-[#1a1a1a] hover:border-[#de2b2b]/50 hover:text-[#de2b2b] transition-all disabled:opacity-50 cursor-pointer"
                >
                  {uploading ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
                  {uploading ? "Uploading..." : "Upload Image"}
                </button>
                <p className="text-[11px] text-[#1a1a1a]/50 mt-1.5">JPEG, PNG, WebP · Max 5MB</p>
                <input
                  type="text"
                  value={form.image}
                  onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
                  placeholder="Or paste image URL..."
                  className="mt-2 w-full px-3 py-1.5 rounded-lg bg-white border border-[#1a1a1a]/12 text-xs text-[#1a1a1a] placeholder:text-[#1a1a1a]/35 focus:outline-none focus:border-[#de2b2b]"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[#1a1a1a]/65 uppercase tracking-wider mb-1.5">
              Category Name <span className="text-[#de2b2b]">*</span>
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Starters, Biriyani's, Desserts"
              className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#1a1a1a]/15 text-[#1a1a1a] placeholder:text-[#1a1a1a]/35 focus:outline-none focus:border-[#de2b2b] focus:ring-2 focus:ring-[#de2b2b]/12 transition-all text-sm shadow-xs"
              required
              autoFocus
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[#1a1a1a]/65 uppercase tracking-wider mb-1.5">
              Description
            </label>
            <textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Brief description of this category..."
              rows={2}
              className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#1a1a1a]/15 text-[#1a1a1a] placeholder:text-[#1a1a1a]/35 focus:outline-none focus:border-[#de2b2b] focus:ring-2 focus:ring-[#de2b2b]/12 transition-all text-sm resize-none shadow-xs"
            />
          </div>

          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <label className="block text-[11px] font-bold text-[#1a1a1a]/65 uppercase tracking-wider mb-1.5">
                Display Order
              </label>
              <input
                type="number"
                min="0"
                value={form.displayOrder}
                onChange={(e) => setForm((f) => ({ ...f, displayOrder: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#1a1a1a]/15 text-[#1a1a1a] focus:outline-none focus:border-[#de2b2b] focus:ring-2 focus:ring-[#de2b2b]/12 transition-all text-sm shadow-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#1a1a1a]/65 uppercase tracking-wider mb-1.5">
                Visible
              </label>
              <button
                type="button"
                onClick={() => setForm((f) => ({ ...f, isActive: !f.isActive }))}
                className={`relative inline-flex items-center h-10 w-16 rounded-xl transition-colors cursor-pointer ${
                  form.isActive ? "bg-emerald-600" : "bg-[#1a1a1a]/20"
                }`}
              >
                <span
                  className={`inline-block w-6 h-6 bg-white rounded-lg shadow transition-transform ${
                    form.isActive ? "translate-x-8" : "translate-x-2"
                  }`}
                />
              </button>
            </div>
          </div>
        </form>

        <div className="flex gap-3 px-6 py-4 bg-[#f8efdc] border-t border-[#1a1a1a]/10">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-5 py-2.5 rounded-full bg-white border border-[#1a1a1a]/15 text-[#1a1a1a]/75 hover:text-[#1a1a1a] hover:bg-[#faf5ea] text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="category-form"
            disabled={saving}
            className="flex-1 px-5 py-2.5 rounded-full bg-[#de2b2b] hover:bg-[#b91c1c] text-[#f8efdc] text-xs font-bold uppercase tracking-wider transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-md shadow-[#de2b2b]/25 cursor-pointer"
          >
            {saving && <Loader2 size={15} className="animate-spin" />}
            {saving ? "Saving..." : category ? "Update" : "Create"}
          </button>
        </div>
      </div>
    </div>
  );
}
