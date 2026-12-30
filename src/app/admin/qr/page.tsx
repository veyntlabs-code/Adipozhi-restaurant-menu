"use client";

import { useEffect, useState, useRef } from "react";
import { QrCode, Download, Printer, Copy, ExternalLink, Loader2, Sparkles } from "lucide-react";
import QRCode from "qrcode";
import toast from "react-hot-toast";

export default function QRPage() {
  const [restaurant, setRestaurant] = useState<{ name: string; slug: string; address?: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL || (typeof window !== "undefined" ? window.location.origin : "");
  const publicUrl = restaurant ? `${appUrl}/menu/${restaurant.slug}` : "";

  useEffect(() => {
    fetch("/api/admin/restaurant")
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setRestaurant(data.data);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (!publicUrl) return;
    let active = true;
    QRCode.toDataURL(publicUrl, {
      width: 440,
      margin: 2,
      color: { dark: "#1a1414", light: "#FFFFFF" },
      errorCorrectionLevel: "H",
    })
      .then((dataUrl) => {
        if (active) setQrDataUrl(dataUrl);
      })
      .catch(() => {
        if (active) toast.error("Failed to generate QR code");
      });
    return () => {
      active = false;
    };
  }, [publicUrl]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(publicUrl);
      toast.success("URL copied to clipboard!");
    } catch {
      toast.error("Failed to copy URL");
    }
  };

  const handleDownload = () => {
    if (!qrDataUrl) return;
    const a = document.createElement("a");
    a.href = qrDataUrl;
    a.download = `${restaurant?.slug || "menu"}-qr-code.png`;
    a.click();
    toast.success("QR code downloaded!");
  };

  const handlePrint = () => {
    if (!qrDataUrl || !restaurant) return;
    const win = window.open("", "_blank");
    if (!win) return;
    win.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>QR Code - ${restaurant.name}</title>
          <style>
            body { font-family: Georgia, serif; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 48px; background: #f8efdc; color: #1a1a1a; }
            .card { background: #fff; border: 2px solid #de2b2b; border-radius: 24px; padding: 36px; text-align: center; max-width: 360px; box-shadow: 0 12px 30px rgba(0,0,0,0.08); }
            .qr { width: 260px; height: 260px; border: 1px solid #eee; border-radius: 16px; padding: 10px; background: #fff; }
            h1 { font-size: 24px; margin: 0 0 6px; color: #de2b2b; }
            p { font-family: sans-serif; color: #555; font-size: 13px; margin: 0 0 18px; }
          </style>
        </head>
        <body>
          <div class="card">
            <h1>${restaurant.name}</h1>
            <p>Scan to view our digital menu</p>
            <img class="qr" src="${qrDataUrl}" alt="QR Code" />
            <p style="margin-top: 16px; margin-bottom: 4px; font-size: 11px; color: #888;">${publicUrl}</p>
          </div>
          <script>window.onload = () => { window.print(); window.close(); }</script>
        </body>
      </html>
    `);
    win.document.close();
  };

  if (loading) {
    return (
      <div className="p-6 lg:p-8 flex items-center justify-center min-h-[60vh]">
        <Loader2 size={32} className="animate-spin text-[#de2b2b]" />
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      <div className="mb-6">
        <p className="text-[11px] font-bold uppercase tracking-widest text-[#de2b2b] mb-1">
          Table Dining Experience
        </p>
        <h1
          className="text-2xl sm:text-3xl font-bold text-[#1a1a1a]"
          style={{ fontFamily: "var(--font-serif), Georgia, serif" }}
        >
          QR Code Studio
        </h1>
        <p className="text-[#1a1a1a]/60 text-sm mt-1">
          Download or print table QR cards for instant customer menu access
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* QR Card */}
        <div className="md:col-span-7 bg-white border border-[#1a1a1a]/10 rounded-3xl overflow-hidden shadow-sm">
          <div className="bg-gradient-to-r from-[#7c2627] via-[#de2b2b] to-[#7c2627] px-6 py-4 text-center text-[#f8efdc]">
            <div className="flex items-center justify-center gap-2">
              <QrCode size={18} />
              <h2
                className="text-lg font-bold tracking-wide"
                style={{ fontFamily: "var(--font-serif), Georgia, serif" }}
              >
                {restaurant?.name}
              </h2>
            </div>
            <p className="text-[11px] uppercase tracking-widest text-[#f8efdc]/80 mt-0.5">
              Scan for Digital Menu
            </p>
          </div>

          <div className="p-6 text-center">
            {/* QR Code Image */}
            <div className="w-56 h-56 mx-auto rounded-2xl bg-[#faf5ea] border border-[#1a1a1a]/10 p-3 shadow-inner mb-4">
              {qrDataUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={qrDataUrl} alt="Menu QR Code" className="w-full h-full rounded-xl" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Loader2 size={32} className="animate-spin text-[#de2b2b]" />
                </div>
              )}
            </div>

            {/* URL display */}
            <div className="bg-[#faf5ea] border border-[#1a1a1a]/10 rounded-xl px-4 py-2.5 mb-5 text-left">
              <p className="text-[10px] text-[#1a1a1a]/50 font-bold uppercase tracking-wider mb-0.5">
                Public Menu URL
              </p>
              <p className="text-xs text-[#de2b2b] break-all font-mono font-semibold">{publicUrl}</p>
            </div>

            {/* Actions */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                id="copy-url-btn"
                onClick={handleCopy}
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#faf5ea] border border-[#1a1a1a]/12 text-[#1a1a1a] hover:border-[#de2b2b]/40 hover:text-[#de2b2b] text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
              >
                <Copy size={14} /> Copy URL
              </button>
              <a
                href={publicUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#faf5ea] border border-[#1a1a1a]/12 text-[#1a1a1a] hover:border-[#de2b2b]/40 hover:text-[#de2b2b] text-xs font-bold uppercase tracking-wider transition-all"
              >
                <ExternalLink size={14} /> Preview
              </a>
              <button
                id="download-qr-btn"
                onClick={handleDownload}
                disabled={!qrDataUrl}
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#de2b2b] hover:bg-[#b91c1c] text-[#f8efdc] text-xs font-bold uppercase tracking-wider transition-all disabled:opacity-50 shadow-md shadow-[#de2b2b]/25 cursor-pointer"
              >
                <Download size={14} /> Download PNG
              </button>
              <button
                id="print-qr-btn"
                onClick={handlePrint}
                disabled={!qrDataUrl}
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1a1a1a] hover:bg-[#7c2627] text-[#f8efdc] text-xs font-bold uppercase tracking-wider transition-all disabled:opacity-50 cursor-pointer"
              >
                <Printer size={14} /> Print Card
              </button>
            </div>
          </div>
        </div>

        {/* Tip */}
        <div className="md:col-span-5 space-y-4">
          <div className="bg-white border border-[#1a1a1a]/10 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center gap-2 text-[#de2b2b] mb-2">
              <Sparkles size={16} />
              <p className="text-xs font-bold uppercase tracking-wider">Table Setup Tips</p>
            </div>
            <ul className="space-y-2.5 text-xs text-[#1a1a1a]/70 leading-relaxed">
              <li>
                Place printed QR cards on dining tables, takeaway counters, and near the entrance arch.
              </li>
              <li>
                Menu price updates or item availability changes reflect live—no need to reprint QR codes.
              </li>
              <li>
                If you update your restaurant URL slug in Settings, return here to download the updated QR.
              </li>
            </ul>
          </div>
        </div>

        <canvas ref={canvasRef} className="hidden" />
      </div>
    </div>
  );
}
