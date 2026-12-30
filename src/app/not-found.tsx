import Link from "next/link";
import { UtensilsCrossed } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#f8efdc] flex items-center justify-center p-4 text-[#1a1a1a]">
      <div className="text-center max-w-sm bg-white border border-[#1a1a1a]/10 rounded-3xl p-8 shadow-sm">
        <div className="w-16 h-16 rounded-2xl bg-[#de2b2b]/10 border border-[#de2b2b]/20 flex items-center justify-center mx-auto mb-5">
          <UtensilsCrossed size={30} className="text-[#de2b2b]" />
        </div>
        <h1
          className="text-4xl font-black text-[#1a1a1a] mb-2"
          style={{ fontFamily: "var(--font-serif), Georgia, serif" }}
        >
          404
        </h1>
        <p className="text-sm text-[#1a1a1a]/60 mb-6">
          The page you&apos;re looking for couldn&apos;t be found.
        </p>
        <div className="flex flex-col sm:flex-row gap-2.5 justify-center">
          <Link
            href="/menu/adipozhi"
            className="px-5 py-2.5 rounded-full bg-[#de2b2b] hover:bg-[#b91c1c] text-[#f8efdc] font-bold text-xs uppercase tracking-wider transition-colors"
          >
            View Menu
          </Link>
          <Link
            href="/admin/login"
            className="px-5 py-2.5 rounded-full bg-[#faf5ea] border border-[#1a1a1a]/15 text-[#1a1a1a] hover:bg-[#efe4ce] font-bold text-xs uppercase tracking-wider transition-colors"
          >
            Admin Login
          </Link>
        </div>
      </div>
    </div>
  );
}
