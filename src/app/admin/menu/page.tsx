"use client";

import { useEffect, useState, useCallback } from "react";
import { Plus, Search, ChevronDown, X } from "lucide-react";
import toast from "react-hot-toast";
import MenuItemTable from "@/components/admin/MenuItemTable";
import MenuItemForm from "@/components/admin/MenuItemForm";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import type { IMenuItem, ICategory } from "@/types";

export default function MenuPage() {
  const [items, setItems] = useState<IMenuItem[]>([]);
  const [categories, setCategories] = useState<ICategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterAvailability, setFilterAvailability] = useState("");
  const [filterFoodType, setFilterFoodType] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState<IMenuItem | null>(null);
  const [deleteItem, setDeleteItem] = useState<IMenuItem | null>(null);

  const buildParams = useCallback(() => {
    const params = new URLSearchParams();
    if (filterCategory) params.set("categoryId", filterCategory);
    if (filterAvailability) params.set("availability", filterAvailability);
    if (filterFoodType) params.set("foodType", filterFoodType);
    return params;
  }, [filterCategory, filterAvailability, filterFoodType]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = buildParams();
      const [itemsRes, catsRes] = await Promise.all([
        fetch(`/api/admin/menu?${params}`),
        fetch("/api/admin/categories"),
      ]);
      const [itemsData, catsData] = await Promise.all([itemsRes.json(), catsRes.json()]);
      if (itemsData.success) setItems(itemsData.data);
      if (catsData.success) setCategories(catsData.data);
    } catch {
      toast.error("Failed to load menu items");
    } finally {
      setLoading(false);
    }
  }, [buildParams]);

  useEffect(() => {
    let active = true;
    const params = buildParams();
    Promise.all([
      fetch(`/api/admin/menu?${params}`).then((r) => r.json()),
      fetch("/api/admin/categories").then((r) => r.json()),
    ])
      .then(([itemsData, catsData]) => {
        if (!active) return;
        if (itemsData.success) setItems(itemsData.data);
        if (catsData.success) setCategories(catsData.data);
      })
      .catch(() => {
        if (active) toast.error("Failed to load menu items");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [buildParams]);

  const handleToggleAvailability = async (item: IMenuItem) => {
    try {
      const res = await fetch(`/api/admin/menu/${item._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isAvailable: !item.isAvailable }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      setItems((prev) =>
        prev.map((i) => (i._id === item._id ? { ...i, isAvailable: !i.isAvailable } : i))
      );
      toast.success(`${item.name} marked as ${!item.isAvailable ? "available" : "unavailable"}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update availability");
    }
  };

  const handleDelete = async () => {
    if (!deleteItem) return;
    const res = await fetch(`/api/admin/menu/${deleteItem._id}`, { method: "DELETE" });
    const data = await res.json();
    if (!data.success) throw new Error(data.error);
    toast.success("Item deleted");
    setDeleteItem(null);
    fetchData();
  };

  const filteredItems = items.filter(
    (item) =>
      !search ||
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.description?.toLowerCase().includes(search.toLowerCase())
  );

  const hasFilters = Boolean(search || filterCategory || filterAvailability || filterFoodType);

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#de2b2b] mb-1">
            Catalog Management
          </p>
          <h1
            className="text-2xl sm:text-3xl font-bold text-[#1a1a1a]"
            style={{ fontFamily: "var(--font-serif), Georgia, serif" }}
          >
            Menu Items
          </h1>
          <p className="text-[#1a1a1a]/60 text-sm mt-1">
            Showing <span className="font-semibold text-[#1a1a1a]">{filteredItems.length}</span> of{" "}
            {items.length} dishes
          </p>
        </div>
        <button
          id="add-menu-item-btn"
          onClick={() => {
            setEditItem(null);
            setShowForm(true);
          }}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#de2b2b] hover:bg-[#b91c1c] text-[#f8efdc] font-bold text-xs uppercase tracking-wider transition-all shadow-md shadow-[#de2b2b]/25 cursor-pointer self-start sm:self-auto"
        >
          <Plus size={16} />
          <span>Add Dish</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white border border-[#1a1a1a]/10 rounded-2xl p-4 mb-6 shadow-sm">
        <div className="flex flex-col lg:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#1a1a1a]/40"
            />
            <input
              id="menu-search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search dishes by name or description..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#faf5ea] border border-[#1a1a1a]/12 text-[#1a1a1a] placeholder:text-[#1a1a1a]/40 focus:outline-none focus:border-[#de2b2b] focus:bg-white transition-all text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="appearance-none pl-3.5 pr-8 py-2.5 rounded-xl bg-[#faf5ea] border border-[#1a1a1a]/12 text-[#1a1a1a] focus:outline-none focus:border-[#de2b2b] text-xs sm:text-sm font-medium cursor-pointer"
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={14}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#1a1a1a]/45 pointer-events-none"
              />
            </div>

            <div className="relative">
              <select
                value={filterAvailability}
                onChange={(e) => setFilterAvailability(e.target.value)}
                className="appearance-none pl-3.5 pr-8 py-2.5 rounded-xl bg-[#faf5ea] border border-[#1a1a1a]/12 text-[#1a1a1a] focus:outline-none focus:border-[#de2b2b] text-xs sm:text-sm font-medium cursor-pointer"
              >
                <option value="">All Status</option>
                <option value="available">Available</option>
                <option value="unavailable">Unavailable</option>
              </select>
              <ChevronDown
                size={14}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#1a1a1a]/45 pointer-events-none"
              />
            </div>

            <div className="relative">
              <select
                value={filterFoodType}
                onChange={(e) => setFilterFoodType(e.target.value)}
                className="appearance-none pl-3.5 pr-8 py-2.5 rounded-xl bg-[#faf5ea] border border-[#1a1a1a]/12 text-[#1a1a1a] focus:outline-none focus:border-[#de2b2b] text-xs sm:text-sm font-medium cursor-pointer"
              >
                <option value="">All Types</option>
                <option value="VEG">Veg</option>
                <option value="NON_VEG">Non-Veg</option>
                <option value="EGG">Egg</option>
              </select>
              <ChevronDown
                size={14}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#1a1a1a]/45 pointer-events-none"
              />
            </div>

            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setFilterCategory("");
                  setFilterAvailability("");
                  setFilterFoodType("");
                }}
                className="inline-flex items-center gap-1 px-3 py-2.5 rounded-xl bg-red-50 text-[#de2b2b] hover:bg-[#de2b2b] hover:text-white text-xs font-bold transition-colors cursor-pointer"
              >
                <X size={13} />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-[#1a1a1a]/10 rounded-2xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="space-y-3 p-6">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 rounded-xl skeleton" />
            ))}
          </div>
        ) : (
          <MenuItemTable
            items={filteredItems}
            onEdit={(item) => {
              setEditItem(item);
              setShowForm(true);
            }}
            onDelete={(item) => setDeleteItem(item)}
            onToggleAvailability={handleToggleAvailability}
          />
        )}
      </div>

      {/* Add/Edit Modal */}
      {showForm && (
        <MenuItemForm
          categories={categories}
          item={editItem}
          onClose={() => {
            setShowForm(false);
            setEditItem(null);
          }}
          onSave={() => {
            setShowForm(false);
            setEditItem(null);
            fetchData();
          }}
        />
      )}

      {/* Delete Confirm */}
      {deleteItem && (
        <ConfirmDialog
          title="Delete Menu Item"
          message={`Are you sure you want to delete "${deleteItem.name}"? This action cannot be undone.`}
          confirmLabel="Delete"
          onConfirm={handleDelete}
          onCancel={() => setDeleteItem(null)}
        />
      )}
    </div>
  );
}
