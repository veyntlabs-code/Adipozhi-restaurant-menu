/** Formats numeric, multi-variant (e.g. "150/190"), or text prices (e.g. "Seasonal Price"). */
export function formatMenuPrice(price: number | string | undefined | null, currency = "₹"): string {
  if (price === undefined || price === null) return "";
  if (typeof price === "number") return `${currency}${price}`;
  const trimmed = price.trim();
  if (!trimmed) return "";
  if (/^\d+(\.\d+)?(\s*\/\s*\d+(\.\d+)?)*$/.test(trimmed)) {
    return `${currency}${trimmed}`;
  }
  return trimmed;
}

/** Normalizes a submitted menu price into a non-negative number or trimmed label string. */
export function parseMenuPrice(raw: unknown): number | string | null {
  if (typeof raw === "number") {
    return Number.isFinite(raw) && raw >= 0 ? raw : null;
  }
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (!trimmed || /^-\s*\d/.test(trimmed)) return null;
    if (/^\d+(\.\d+)?$/.test(trimmed)) {
      const n = Number(trimmed);
      return Number.isFinite(n) && n >= 0 ? n : null;
    }
    return trimmed;
  }
  return null;
}
