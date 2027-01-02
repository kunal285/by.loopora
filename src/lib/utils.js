const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function cn(...classes) {
  return classes.flat(Infinity).filter(Boolean).join(" ");
}

export function formatPrice(amount, currencySymbol = "₹") {
  const num = Number(amount) || 0;
  if (!currencySymbol || currencySymbol === "₹" || currencySymbol === "INR") {
    return inrFormatter.format(num);
  }
  return `${currencySymbol}${num.toLocaleString("en-IN", {
    maximumFractionDigits: 0,
  })}`;
}

export function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function formatStatusLabel(status) {
  switch (status) {
    case "ready-to-ship":
      return "Ready to Ship";
    case "made-to-order":
      return "Made to Order";
    case "sold-out":
      return "Sold Out";
    default:
      return status || "";
  }
}

export function buildWhatsAppUrl(phoneNumber, message) {
  const digits = String(phoneNumber || "").replace(/\D/g, "");
  const encoded = encodeURIComponent(message || "");
  if (!digits) {
    return `https://wa.me/?text=${encoded}`;
  }
  return `https://wa.me/${digits}?text=${encoded}`;
}

export function buildInstagramProfileUrl(handle = "by.loopora") {
  const clean = String(handle || "by.loopora").replace(/^@/, "").trim();
  return `https://www.instagram.com/${clean}/`;
}

export function serializeFirestoreDoc(doc) {
  if (!doc) return null;
  const data = typeof doc.data === "function" ? doc.data() : doc;
  const result = { id: doc.id || data.id };

  for (const [key, value] of Object.entries(data)) {
    if (value && typeof value.toDate === "function") {
      result[key] = value.toDate().toISOString();
    } else if (Array.isArray(value)) {
      result[key] = value.map((item) =>
        item && typeof item.toDate === "function"
          ? item.toDate().toISOString()
          : item
      );
    } else {
      result[key] = value;
    }
  }
  return result;
}
