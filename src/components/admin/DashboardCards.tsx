"use client";

import { UtensilsCrossed, CheckCircle2, XCircle, Tag } from "lucide-react";
import type { DashboardStats } from "@/types";

interface Props {
  stats: DashboardStats;
}

const cards = [
  {
    key: "totalItems" as const,
    label: "Total Dishes",
    icon: UtensilsCrossed,
    accentBar: "bg-[#1a1a1a]",
    iconBg: "bg-[#1a1a1a]/8 text-[#1a1a1a]",
    valueColor: "text-[#1a1a1a]",
  },
  {
    key: "availableItems" as const,
    label: "Available",
    icon: CheckCircle2,
    accentBar: "bg-emerald-600",
    iconBg: "bg-emerald-50 text-emerald-700 border border-emerald-200/70",
    valueColor: "text-emerald-700",
  },
  {
    key: "unavailableItems" as const,
    label: "Unavailable",
    icon: XCircle,
    accentBar: "bg-[#de2b2b]",
    iconBg: "bg-red-50 text-[#de2b2b] border border-red-200/70",
    valueColor: "text-[#de2b2b]",
  },
  {
    key: "totalCategories" as const,
    label: "Categories",
    icon: Tag,
    accentBar: "bg-[#7c2627]",
    iconBg: "bg-[#f8efdc] text-[#7c2627] border border-[#7c2627]/15",
    valueColor: "text-[#7c2627]",
  },
];

export default function DashboardCards({ stats }: Props) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map(({ key, label, icon: Icon, accentBar, iconBg, valueColor }) => (
        <div
          key={key}
          className="relative overflow-hidden bg-white border border-[#1a1a1a]/10 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all animate-fade-in"
        >
          <div className={`absolute top-0 left-0 right-0 h-1 ${accentBar}`} />
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold text-[#1a1a1a]/55 uppercase tracking-widest mb-1.5">
                {label}
              </p>
              <p
                className={`text-3xl sm:text-4xl font-black ${valueColor}`}
                style={{ fontFamily: "var(--font-serif), Georgia, serif" }}
              >
                {stats[key]}
              </p>
            </div>
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
              <Icon size={20} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
