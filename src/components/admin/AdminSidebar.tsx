"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  UtensilsCrossed,
  Tag,
  QrCode,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  ExternalLink,
} from "lucide-react";
import toast from "react-hot-toast";

const navItems = [
  { href: "/admin/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/admin/menu", icon: UtensilsCrossed, label: "Menu" },
  { href: "/admin/categories", icon: Tag, label: "Categories" },
  { href: "/admin/qr", icon: QrCode, label: "QR Code" },
  { href: "/admin/settings", icon: Settings, label: "Settings" },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      toast.success("Logged out successfully");
      router.push("/admin/login");
    } catch {
      toast.error("Logout failed");
    }
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Brand Header */}
      <div
        className={`relative overflow-hidden flex items-center gap-3 px-4 py-5 border-b border-white/10 bg-gradient-to-br from-[#7c2627]/45 via-[#1a1414] to-[#1a1414] ${
          collapsed ? "justify-center" : ""
        }`}
      >
        <div className="w-10 h-10 rounded-xl overflow-hidden border border-white/20 flex-shrink-0 shadow-md shadow-black/40">
          <Image
            src="/adipozhi-rose-logo.jpg"
            alt="Adipozhi Logo"
            width={40}
            height={40}
            className="w-full h-full object-cover"
          />
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <p
              className="text-base font-bold text-[#f8efdc] leading-tight tracking-wide truncate"
              style={{ fontFamily: "var(--font-serif), Georgia, serif" }}
            >
              Adipozhi
            </p>
            <p className="text-[11px] uppercase tracking-widest text-[#f8efdc]/55 font-medium">
              Admin Studio
            </p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-5 space-y-1.5">
        {navItems.map(({ href, icon: Icon, label }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setMobileOpen(false)}
              title={collapsed ? label : undefined}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-200 group ${
                active
                  ? "bg-[#de2b2b] text-[#f8efdc] shadow-lg shadow-[#de2b2b]/25 font-semibold"
                  : "text-[#f8efdc]/65 hover:text-[#f8efdc] hover:bg-white/8"
              } ${collapsed ? "justify-center" : ""}`}
            >
              <Icon size={19} className="flex-shrink-0" />
              {!collapsed && <span className="text-sm">{label}</span>}
              {!collapsed && active && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-[#f8efdc]" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Public Menu Link + Logout */}
      <div className="px-3 pb-4 border-t border-white/10 pt-4 space-y-1.5">
        <Link
          href="/menu/adipozhi"
          target="_blank"
          rel="noopener noreferrer"
          title={collapsed ? "View Public Menu" : undefined}
          className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[#f8efdc]/75 hover:text-[#f8efdc] hover:bg-white/8 transition-all duration-200 ${
            collapsed ? "justify-center" : ""
          }`}
        >
          <ExternalLink size={18} className="flex-shrink-0 text-[#f87171]" />
          {!collapsed && <span className="text-sm font-medium">Live Menu</span>}
        </Link>

        <button
          onClick={handleLogout}
          title={collapsed ? "Logout" : undefined}
          className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[#f8efdc]/60 hover:text-red-300 hover:bg-red-500/15 transition-all duration-200 cursor-pointer ${
            collapsed ? "justify-center" : ""
          }`}
        >
          <LogOut size={18} className="flex-shrink-0" />
          {!collapsed && <span className="text-sm font-medium">Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col h-screen sticky top-0 bg-[#1a1414] border-r border-black/15 shadow-xl transition-all duration-300 ${
          collapsed ? "w-[72px]" : "w-64"
        }`}
      >
        {renderSidebarContent()}
        <button
          onClick={() => setCollapsed(!collapsed)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-[#2a1f1f] border border-white/15 flex items-center justify-center text-[#f8efdc]/75 hover:text-white hover:bg-[#de2b2b] transition-colors z-10 shadow-md cursor-pointer"
        >
          {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
        </button>
      </aside>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-[#1a1414] border-b border-white/10 px-4 py-3 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg overflow-hidden border border-white/15 bg-[#1a1414]">
            <Image
              src="/adipozhi-rose-logo.jpg"
              alt="Adipozhi Logo"
              width={32}
              height={32}
              className="w-full h-full object-cover"
            />
          </div>
          <span
            className="text-base font-bold text-[#f8efdc]"
            style={{ fontFamily: "var(--font-serif), Georgia, serif" }}
          >
            Adipozhi
          </span>
        </div>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle navigation menu"
          className="w-9 h-9 flex items-center justify-center rounded-lg bg-white/10 text-[#f8efdc] hover:bg-[#de2b2b] transition-colors cursor-pointer"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <>
          <div
            className="lg:hidden fixed inset-0 bg-black/60 z-40 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="lg:hidden fixed top-0 left-0 bottom-0 w-64 bg-[#1a1414] z-50 shadow-2xl animate-slide-in">
            <div className="pt-16 h-full">
              {renderSidebarContent()}
            </div>
          </aside>
        </>
      )}
    </>
  );
}
