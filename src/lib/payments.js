import crypto from "node:crypto";

export function isRazorpayConfigured() {
  return Boolean(
    process.env.RAZORPAY_KEY_ID &&
      process.env.RAZORPAY_KEY_SECRET &&
      (process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID)
  );
}

export function getActivePaymentProvider() {
  if (isRazorpayConfigured()) {
    return {
      id: "razorpay",
      label: "Razorpay (UPI, Cards, Netbanking)",
      supportsOnlineCapture: true,
    };
  }
  return {
    id: "razorpay-local",
    label: "Razorpay Ready (Local Preview Mode)",
    supportsOnlineCapture: false,
  };
}

export async function createRazorpayOrder({
  orderNumber,
  amountInInr,
  notes = {},
}) {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  const amountPaise = Math.round(Number(amountInInr) * 100);

  if (!keyId || !keySecret) {
    return {
      mode: "local-fallback",
      razorpayOrderId: `local_${orderNumber}`,
      amountPaise,
      currency: "INR",
      keyId: "",
    };
  }

  const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: amountPaise,
      currency: "INR",
      receipt: orderNumber,
      notes,
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Razorpay order creation failed: ${res.status} ${errText}`);
  }

  const data = await res.json();
  return {
    mode: "live",
    razorpayOrderId: data.id,
    amountPaise: data.amount,
    currency: data.currency || "INR",
    keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || keyId,
  };
}

export function verifyRazorpaySignature({
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
}) {
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) return true; // Local fallback mode when secret is not configured

  if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
    return false;
  }

  const payload = `${razorpayOrderId}|${razorpayPaymentId}`;
  const expected = crypto
    .createHmac("sha256", keySecret)
    .update(payload)
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(String(razorpaySignature), "utf8");

  if (expectedBuf.length !== actualBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

export function verifyRazorpayWebhookSignature({ rawBody, signature }) {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret || !signature || !rawBody) {
    return false;
  }

  const expected = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(String(signature), "utf8");

  if (expectedBuf.length !== actualBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}
