const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api";

export function getApiOrigin() {
  if (API_BASE.startsWith("http")) {
    return API_BASE.replace(/\/api\/?$/, "");
  }
  return "";
}

export function resolveImageUrl(path) {
  if (!path) return "/images/hero-spread.jpg";
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  if (path.startsWith("/uploads/")) {
    const origin = getApiOrigin();
    return origin ? `${origin}${path}` : path;
  }
  return path;
}

export function formatCurrency(value) {
  const num = Number(value || 0);
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
}

export function formatDateTime(isoString) {
  if (!isoString) return "";
  const date = new Date(isoString);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export const ORDER_STATUS_FLOW = [
  "Pending",
  "Confirmed",
  "Preparing",
  "Ready",
  "Out for Delivery",
  "Delivered",
];

export const ALL_ORDER_STATUSES = [...ORDER_STATUS_FLOW, "Cancelled"];

export const STATUS_BADGE_STYLES = {
  Pending: "border-amber-300 bg-amber-50 text-amber-900",
  Confirmed: "border-stone-300 bg-beige-100 text-charcoal",
  Preparing: "border-orange-300 bg-terracotta-tint text-terracotta",
  Ready: "border-sky-300 bg-sky-50 text-sky-900",
  "Out for Delivery": "border-indigo-300 bg-indigo-50 text-indigo-900",
  Delivered: "border-emerald-300 bg-emerald-50 text-emerald-900",
  Cancelled: "border-red-300 bg-red-50 text-red-800",
};

export function extractApiError(error, fallback = "Something went wrong. Please try again.") {
  const detail = error?.response?.data?.detail;
  if (typeof detail === "string" && detail.trim()) {
    return detail;
  }
  if (Array.isArray(detail) && detail.length > 0) {
    return detail.map((d) => d.msg || String(d)).join(", ");
  }
  if (error?.message && !error.message.includes("status code")) {
    return error.message;
  }
  return fallback;
}
