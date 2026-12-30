"use client";

import { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import { Plus, Pencil, Trash2, ChevronUp, ChevronDown, Tag } from "lucide-react";
import toast from "react-hot-toast";
import CategoryForm from "@/components/admin/CategoryForm";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import type { ICategory } from "@/types";

export default function CategoriesPage() {
  const [categories, setCategories] = useState<ICategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editCategory, setEditCategory] = useState<ICategory | null>(null);
  const [deleteCategory, setDeleteCategory] = useState<ICategory | null>(null);

  const fetchCategories = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/categories");
      const data = await res.json();
      if (data.success) setCategories(data.data);
    } catch {
      toast.error("Failed to load categories");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/categories")
      .then((res) => res.json())
      .then((data) => {
        if (active && data.success) setCategories(data.data);
      })
      .catch(() => {
        if (active) toast.error("Failed to load categories");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleToggleActive = async (cat: ICategory) => {
    try {
      const res = await fetch(`/api/admin/categories/${cat._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !cat.isActive }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      setCategories((prev) =>
        prev.map((c) => (c._id === cat._id ? { ...c, isActive: !c.isActive } : c))
      );
      toast.success(`${cat.name} ${!cat.isActive ? "enabled" : "disabled"}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update");
    }
  };

  const handleReorder = async (cat: ICategory, direction: "up" | "down") => {
    const idx = categories.findIndex((c) => c._id === cat._id);
    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= categories.length) return;

    const newOrder = [...categories];
    const swapCat = newOrder[swapIdx];
    [newOrder[idx], newOrder[swapIdx]] = [newOrder[swapIdx], newOrder[idx]];
    setCategories(newOrder);

    try {
      await Promise.all([
        fetch(`/api/admin/categories/${cat._id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ displayOrder: swapCat.displayOrder }),
        }),
        fetch(`/api/admin/categories/${swapCat._id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ displayOrder: cat.displayOrder }),
        }),
      ]);
    } catch {
      toast.error("Failed to reorder");
      fetchCategories();
    }
  };

  const handleDelete = async () => {
    if (!deleteCategory) return;
    const res = await fetch(`/api/admin/categories/${deleteCategory._id}`, { method: "DELETE" });
    const data = await res.json();
    if (!data.success) throw new Error(data.error);
    toast.success("Category deleted");
    setDeleteCategory(null);
    fetchCategories();
  };

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#de2b2b] mb-1">
            Menu Structure
          </p>
          <h1
            className="text-2xl sm:text-3xl font-bold text-[#1a1a1a]"
            style={{ fontFamily: "var(--font-serif), Georgia, serif" }}
          >
            Categories
          </h1>
          <p className="text-[#1a1a1a]/60 text-sm mt-1">
            {categories.length} menu sections · Use arrows to adjust display order
          </p>
        </div>
        <button
          id="add-category-btn"
          onClick={() => {
            setEditCategory(null);
            setShowForm(true);
          }}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#de2b2b] hover:bg-[#b91c1c] text-[#f8efdc] font-bold text-xs uppercase tracking-wider transition-all shadow-md shadow-[#de2b2b]/25 cursor-pointer self-start sm:self-auto"
        >
          <Plus size={16} />
          <span>Add Category</span>
        </button>
      </div>

      {/* Categories List */}
      <div className="bg-white border border-[#1a1a1a]/10 rounded-2xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="space-y-3 p-6">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-18 rounded-xl skeleton" />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-[#1a1a1a]/50">
            <div className="w-14 h-14 rounded-full bg-[#f8efdc] flex items-center justify-center mb-3">
              <Tag size={24} className="text-[#de2b2b]/60" />
            </div>
            <p className="font-bold text-[#1a1a1a]">No categories yet</p>
            <p className="text-sm mt-1">Create your first category to organize your menu</p>
          </div>
        ) : (
          <div className="divide-y divide-[#1a1a1a]/8">
            {categories.map((cat, idx) => (
              <div
                key={cat._id}
                className="flex items-center gap-3 sm:gap-4 px-4 sm:px-5 py-3.5 hover:bg-[#f8efdc]/45 transition-colors group animate-fade-in"
              >
                {/* Reorder */}
                <div className="flex flex-col gap-0.5">
                  <button
                    onClick={() => handleReorder(cat, "up")}
                    disabled={idx === 0}
                    aria-label="Move up"
                    className="w-6 h-6 flex items-center justify-center rounded-md text-[#1a1a1a]/45 hover:text-[#de2b2b] hover:bg-[#f8efdc] transition-colors disabled:opacity-25 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <ChevronUp size={14} />
                  </button>
                  <button
                    onClick={() => handleReorder(cat, "down")}
                    disabled={idx === categories.length - 1}
                    aria-label="Move down"
                    className="w-6 h-6 flex items-center justify-center rounded-md text-[#1a1a1a]/45 hover:text-[#de2b2b] hover:bg-[#f8efdc] transition-colors disabled:opacity-25 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <ChevronDown size={14} />
                  </button>
                </div>

                {/* Order badge */}
                <div className="w-8 h-8 rounded-lg bg-[#f8efdc] border border-[#1a1a1a]/10 flex items-center justify-center text-xs font-black text-[#7c2627] flex-shrink-0">
                  {idx + 1}
                </div>

                {/* Thumbnail */}
                <div className="w-11 h-11 rounded-xl overflow-hidden bg-[#f8efdc] border border-[#1a1a1a]/10 flex-shrink-0 shadow-xs">
                  <Image
                    src={
                      cat.image && cat.image !== "/adipozhi-logo.png"
                        ? cat.image
                        : "/adipozhi-rose-logo.jpg"
                    }
                    alt={cat.name}
                    width={44}
                    height={44}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p
                      className="font-bold text-[#1a1a1a] text-sm sm:text-base truncate"
                      style={{ fontFamily: "var(--font-serif), Georgia, serif" }}
                    >
                      {cat.name}
                    </p>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        cat.isActive
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-[#1a1a1a]/8 text-[#1a1a1a]/50"
                      }`}
                    >
                      {cat.isActive ? "Active" : "Hidden"}
                    </span>
                  </div>
                  {cat.description && (
                    <p className="text-xs text-[#1a1a1a]/55 truncate mt-0.5">{cat.description}</p>
                  )}
                </div>

                {/* Toggle Active */}
                <button
                  onClick={() => handleToggleActive(cat)}
                  className={`relative inline-flex items-center h-6 w-11 rounded-full transition-colors cursor-pointer shrink-0 ${
                    cat.isActive ? "bg-emerald-600" : "bg-[#1a1a1a]/20"
                  }`}
                  title={cat.isActive ? "Disable category" : "Enable category"}
                >
                  <span
                    className={`inline-block w-4 h-4 bg-white rounded-full shadow transition-transform ${
                      cat.isActive ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>

                {/* Actions */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => {
                      setEditCategory(cat);
                      setShowForm(true);
                    }}
                    aria-label={`Edit ${cat.name}`}
                    className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#f8efdc] text-[#1a1a1a]/75 hover:bg-[#1a1a1a] hover:text-white border border-[#1a1a1a]/10 transition-colors cursor-pointer"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    onClick={() => setDeleteCategory(cat)}
                    aria-label={`Delete ${cat.name}`}
                    className="w-8 h-8 flex items-center justify-center rounded-lg bg-red-50 text-[#de2b2b] hover:bg-[#de2b2b] hover:text-white border border-red-200/70 transition-colors cursor-pointer"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showForm && (
        <CategoryForm
          category={editCategory}
          onClose={() => {
            setShowForm(false);
            setEditCategory(null);
          }}
          onSave={() => {
            setShowForm(false);
            setEditCategory(null);
            fetchCategories();
          }}
        />
      )}

      {deleteCategory && (
        <ConfirmDialog
          title="Delete Category"
          message={`Are you sure you want to delete "${deleteCategory.name}"? All menu items must be removed first.`}
          confirmLabel="Delete"
          onConfirm={handleDelete}
          onCancel={() => setDeleteCategory(null)}
        />
      )}
    </div>
  );
}
