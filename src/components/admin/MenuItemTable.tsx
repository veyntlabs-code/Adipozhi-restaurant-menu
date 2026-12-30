"use client";

import Image from "next/image";
import { Pencil, Trash2, UtensilsCrossed, Flame, Star } from "lucide-react";
import type { IMenuItem, ICategory } from "@/types";
import { formatMenuPrice } from "@/lib/formatPrice";

interface Props {
  items: IMenuItem[];
  onEdit: (item: IMenuItem) => void;
  onDelete: (item: IMenuItem) => void;
  onToggleAvailability: (item: IMenuItem) => void;
}

export default function MenuItemTable({ items, onEdit, onDelete, onToggleAvailability }: Props) {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-[#1a1a1a]/50">
        <div className="w-14 h-14 rounded-full bg-[#f8efdc] flex items-center justify-center mb-3">
          <UtensilsCrossed size={24} className="text-[#de2b2b]/60" />
        </div>
        <p className="font-bold text-[#1a1a1a]">No menu items found</p>
        <p className="text-sm mt-1">Try adjusting your filters or add a new dish</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-[#1a1a1a]/10 bg-[#faf5ea]/80">
            {["Dish", "Item Name", "Category", "Price", "Diet", "Available", "Featured", "Actions"].map(
              (h) => (
                <th
                  key={h}
                  className="text-left text-[11px] font-bold text-[#1a1a1a]/55 uppercase tracking-wider px-4 py-3.5 whitespace-nowrap"
                >
                  {h}
                </th>
              )
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#1a1a1a]/8">
          {items.map((item) => {
            const categoryName =
              typeof item.categoryId === "object" ? (item.categoryId as ICategory).name : "—";
            const isVeg = item.foodType === "VEG";
            const isEgg = item.foodType === "EGG";

            return (
              <tr
                key={item._id}
                className="hover:bg-[#f8efdc]/45 transition-colors group"
              >
                <td className="px-4 py-3">
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#f8efdc] border border-[#1a1a1a]/10 flex items-center justify-center flex-shrink-0 shadow-xs">
                    <Image
                      src={
                        item.image && item.image !== "/adipozhi-logo.png"
                          ? item.image
                          : "/adipozhi-rose-logo.jpg"
                      }
                      alt={item.name}
                      width={48}
                      height={48}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </td>
                <td className="px-4 py-3 min-w-[200px]">
                  <div className="flex items-center gap-1.5">
                    <p className="text-sm font-bold text-[#1a1a1a] group-hover:text-[#de2b2b] transition-colors">
                      {item.name}
                    </p>
                    {item.isSpicy && (
                      <span
                        title="Spicy"
                        className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-bold uppercase bg-red-50 text-[#de2b2b] border border-red-200/70"
                      >
                        <Flame size={10} className="fill-[#de2b2b]" />
                        Spicy
                      </span>
                    )}
                  </div>
                  {item.description && (
                    <p className="text-xs text-[#1a1a1a]/55 truncate max-w-xs mt-0.5">
                      {item.description}
                    </p>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span className="inline-block px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#f8efdc] text-[#7c2627] border border-[#7c2627]/15 whitespace-nowrap">
                    {categoryName}
                  </span>
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <span
                    className="text-sm font-black text-[#de2b2b]"
                    style={{ fontFamily: "var(--font-serif), Georgia, serif" }}
                  >
                    {formatMenuPrice(item.price)}
                  </span>
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                      isVeg
                        ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                        : isEgg
                        ? "bg-amber-50 text-amber-800 border-amber-200"
                        : "bg-red-50 text-[#de2b2b] border-red-200"
                    }`}
                  >
                    <span
                      className={`w-3 h-3 border-[1.5px] rounded-xs flex items-center justify-center ${
                        isVeg ? "border-green-600" : isEgg ? "border-amber-500" : "border-red-600"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isVeg ? "bg-green-600" : isEgg ? "bg-amber-500" : "bg-red-600"
                        }`}
                      />
                    </span>
                    {isVeg ? "Veg" : isEgg ? "Egg" : "Non-Veg"}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => onToggleAvailability(item)}
                    className={`relative inline-flex items-center h-6 w-11 rounded-full transition-colors cursor-pointer ${
                      item.isAvailable ? "bg-emerald-600" : "bg-[#1a1a1a]/20"
                    }`}
                    title={item.isAvailable ? "Click to mark unavailable" : "Click to mark available"}
                  >
                    <span
                      className={`inline-block w-4 h-4 bg-white rounded-full shadow transition-transform ${
                        item.isAvailable ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>
                </td>
                <td className="px-4 py-3">
                  {item.isFeatured ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                      <Star size={11} className="fill-amber-500 text-amber-500" />
                      Featured
                    </span>
                  ) : (
                    <span className="text-[#1a1a1a]/30 text-sm">—</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => onEdit(item)}
                      aria-label={`Edit ${item.name}`}
                      className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#f8efdc] text-[#1a1a1a]/75 hover:bg-[#1a1a1a] hover:text-white border border-[#1a1a1a]/10 transition-colors cursor-pointer"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() => onDelete(item)}
                      aria-label={`Delete ${item.name}`}
                      className="w-8 h-8 flex items-center justify-center rounded-lg bg-red-50 text-[#de2b2b] hover:bg-[#de2b2b] hover:text-white border border-red-200/70 transition-colors cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
