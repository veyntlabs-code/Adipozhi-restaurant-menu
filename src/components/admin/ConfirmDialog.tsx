"use client";

import { AlertTriangle, Loader2 } from "lucide-react";
import { useState } from "react";

interface Props {
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => Promise<void>;
  onCancel: () => void;
  variant?: "danger" | "warning";
}

export default function ConfirmDialog({
  title,
  message,
  confirmLabel = "Delete",
  onConfirm,
  onCancel,
  variant = "danger",
}: Props) {
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    setLoading(true);
    try {
      await onConfirm();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#140a0a]/70 backdrop-blur-sm"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-sm bg-[#fffcf7] border border-[#1a1a1a]/10 rounded-3xl shadow-2xl animate-fade-in overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 text-center">
          <div
            className={`w-14 h-14 rounded-full mx-auto flex items-center justify-center mb-4 ${
              variant === "danger"
                ? "bg-red-50 text-[#de2b2b] border border-red-200"
                : "bg-amber-50 text-amber-600 border border-amber-200"
            }`}
          >
            <AlertTriangle size={26} />
          </div>
          <h3
            className="text-xl font-bold text-[#1a1a1a] mb-2"
            style={{ fontFamily: "var(--font-serif), Georgia, serif" }}
          >
            {title}
          </h3>
          <p className="text-sm text-[#1a1a1a]/65 leading-relaxed">{message}</p>
        </div>
        <div className="flex gap-3 px-6 py-4 bg-[#f8efdc] border-t border-[#1a1a1a]/10">
          <button
            onClick={onCancel}
            disabled={loading}
            className="flex-1 px-5 py-2.5 rounded-full bg-white border border-[#1a1a1a]/15 text-[#1a1a1a]/75 hover:text-[#1a1a1a] text-xs font-bold uppercase tracking-wider transition-colors disabled:opacity-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={loading}
            className={`flex-1 px-5 py-2.5 rounded-full text-white text-xs font-bold uppercase tracking-wider transition-colors disabled:opacity-50 flex items-center justify-center gap-2 shadow-md cursor-pointer ${
              variant === "danger"
                ? "bg-[#de2b2b] hover:bg-[#b91c1c] shadow-[#de2b2b]/25"
                : "bg-amber-600 hover:bg-amber-700 shadow-amber-600/25"
            }`}
          >
            {loading && <Loader2 size={15} className="animate-spin" />}
            {loading ? "Processing..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
