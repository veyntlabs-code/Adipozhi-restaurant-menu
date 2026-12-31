"use client";

import { usePathname } from "next/navigation";
import { Toaster } from "react-hot-toast";
import AdminSidebar from "@/components/admin/AdminSidebar";

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLoginPage = pathname === "/admin/login";

  if (isLoginPage) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen bg-[#f8efdc] text-[#1a1a1a]">
      <AdminSidebar />
      <main className="flex-1 min-w-0 lg:overflow-y-auto pt-16 lg:pt-0">{children}</main>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "#1a1414",
            color: "#f8efdc",
            border: "1px solid rgba(255,255,255,0.12)",
            borderRadius: "14px",
            fontSize: "14px",
            boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
          },
          success: { iconTheme: { primary: "#22c55e", secondary: "#fff" } },
          error: { iconTheme: { primary: "#de2b2b", secondary: "#fff" } },
        }}
      />
    </div>
  );
}
