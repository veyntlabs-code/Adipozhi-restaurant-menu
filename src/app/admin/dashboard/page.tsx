"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Plus,
  UtensilsCrossed,
  QrCode,
  Eye,
  ArrowUpRight,
  Flame,
  Star,
  Sparkles,
} from "lucide-react";
import DashboardCards from "@/components/admin/DashboardCards";
import { formatMenuPrice } from "@/lib/formatPrice";
import type { DashboardStats, IMenuItem, ICategory } from "@/types";

function SkeletonCard() {
  return <div className="h-28 rounded-2xl skeleton" />;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [restaurant, setRestaurant] = useState<{ name: string; slug: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/dashboard").then((r) => r.json()),
      fetch("/api/admin/restaurant").then((r) => r.json()),
    ]).then(([statsData, restaurantData]) => {
      if (statsData.success) setStats(statsData.data);
      if (restaurantData.success) setRestaurant(restaurantData.data);
      setLoading(false);
    });
  }, []);

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "";
  const publicUrl = restaurant ? `${appUrl}/menu/${restaurant.slug}` : "/menu/adipozhi";

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#de2b2b] mb-1.5">
            <Sparkles size={12} />
            Restaurant Overview
          </span>
          <h1
            className="text-2xl sm:text-3xl font-bold text-[#1a1a1a]"
            style={{ fontFamily: "var(--font-serif), Georgia, serif" }}
          >
            {restaurant ? `Welcome, ${restaurant.name}` : "Dashboard"}
          </h1>
          <p className="text-[#1a1a1a]/60 text-sm mt-1">
            Manage your digital menu catalog, pricing, and table QR codes
          </p>
        </div>

        <Link
          href={publicUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1a1a1a] hover:bg-[#de2b2b] text-[#f8efdc] text-xs font-bold uppercase tracking-wider transition-colors shadow-sm self-start sm:self-auto"
        >
          <Eye size={15} />
          <span>Preview Live Menu</span>
          <ArrowUpRight size={14} />
        </Link>
      </div>

      {/* Stats Cards */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[...Array(4)].map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : stats ? (
        <div className="mb-8">
          <DashboardCards stats={stats} />
        </div>
      ) : null}

      {/* Quick Actions */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          {
            href: "/admin/menu",
            icon: Plus,
            label: "Add Dish",
            desc: "Create a new menu item",
            iconStyle: "bg-[#de2b2b] text-white shadow-sm shadow-[#de2b2b]/25",
          },
          {
            href: "/admin/menu",
            icon: UtensilsCrossed,
            label: "Manage Menu",
            desc: "Edit dishes & pricing",
            iconStyle: "bg-[#7c2627] text-[#f8efdc]",
          },
          {
            href: "/admin/qr",
            icon: QrCode,
            label: "Generate QR",
            desc: "Download or print table QR",
            iconStyle: "bg-[#1a1a1a] text-[#f8efdc]",
          },
          {
            href: publicUrl,
            icon: Eye,
            label: "Preview Catalog",
            desc: "Open customer view",
            iconStyle: "bg-emerald-700 text-white",
            external: true,
          },
        ].map(({ href, icon: Icon, label, desc, iconStyle, external }) => (
          <Link
            key={label}
            href={href}
            target={external ? "_blank" : undefined}
            rel={external ? "noopener noreferrer" : undefined}
            className="bg-white border border-[#1a1a1a]/10 rounded-2xl p-4 sm:p-5 shadow-sm hover:shadow-md hover:border-[#de2b2b]/35 transition-all group flex flex-col justify-between"
          >
            <div className="flex items-start justify-between mb-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${iconStyle}`}>
                <Icon size={19} />
              </div>
              <ArrowUpRight
                size={16}
                className="text-[#1a1a1a]/30 group-hover:text-[#de2b2b] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
              />
            </div>
            <div>
              <p className="text-sm font-bold text-[#1a1a1a] group-hover:text-[#de2b2b] transition-colors">
                {label}
              </p>
              <p className="text-xs text-[#1a1a1a]/55 mt-0.5">{desc}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Recent Items */}
      {stats?.recentItems && stats.recentItems.length > 0 && (
        <div className="bg-white border border-[#1a1a1a]/10 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-[#1a1a1a]/10 bg-[#faf5ea]/70 flex items-center justify-between">
            <div>
              <h2
                className="text-lg font-bold text-[#1a1a1a]"
                style={{ fontFamily: "var(--font-serif), Georgia, serif" }}
              >
                Recently Updated Items
              </h2>
              <p className="text-xs text-[#1a1a1a]/55">Latest dishes in your digital catalog</p>
            </div>
            <Link
              href="/admin/menu"
              className="text-xs font-bold uppercase tracking-wider text-[#de2b2b] hover:text-[#7c2627] transition-colors inline-flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowUpRight size={14} />
            </Link>
          </div>
          <div className="divide-y divide-[#1a1a1a]/8">
            {stats.recentItems.map((item: IMenuItem) => {
              const cat = item.categoryId as ICategory;
              const isVeg = item.foodType === "VEG";
              const isEgg = item.foodType === "EGG";
              return (
                <div
                  key={item._id}
                  className="flex items-center gap-4 px-6 py-3.5 hover:bg-[#f8efdc]/45 transition-colors"
                >
                  <div className="w-12 h-12 rounded-xl bg-[#f8efdc] border border-[#1a1a1a]/10 overflow-hidden flex items-center justify-center flex-shrink-0 shadow-xs">
                    <Image
                      src={item.image && item.image !== "/adipozhi-logo.png" ? item.image : "/adipozhi-rose-logo.jpg"}
                      alt={item.name}
                      width={48}
                      height={48}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-3.5 h-3.5 border-2 rounded-sm flex items-center justify-center shrink-0 ${
                          isVeg ? "border-green-600" : isEgg ? "border-amber-500" : "border-red-600"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isVeg ? "bg-green-600" : isEgg ? "bg-amber-500" : "bg-red-600"
                          }`}
                        />
                      </span>
                      <p className="text-sm font-bold text-[#1a1a1a] truncate">{item.name}</p>
                      {item.isFeatured && (
                        <span className="hidden sm:inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                          <Star size={10} className="fill-amber-600 text-amber-600" />
                          Featured
                        </span>
                      )}
                      {item.isSpicy && (
                        <span className="hidden sm:inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-[#de2b2b]">
                          <Flame size={10} className="fill-[#de2b2b]" />
                          Spicy
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1a1a1a]/50 mt-0.5 truncate">
                      {cat?.name}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p
                      className="text-sm sm:text-base font-black text-[#de2b2b]"
                      style={{ fontFamily: "var(--font-serif), Georgia, serif" }}
                    >
                      {formatMenuPrice(item.price)}
                    </p>
                    <span
                      className={`inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full mt-0.5 ${
                        item.isAvailable
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200/80"
                          : "bg-red-50 text-[#de2b2b] border border-red-200/80"
                      }`}
                    >
                      {item.isAvailable ? "Available" : "Unavailable"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
