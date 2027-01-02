/**
 * Branded HTML + plain-text email receipt templates for by.loopora.
 * Pure JS, table-based layout with inline styles for broad email-client support.
 */

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

function formatInr(amount) {
  return inrFormatter.format(Number(amount) || 0);
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatIst(isoOrDate) {
  const d = isoOrDate ? new Date(isoOrDate) : new Date();
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }) + " IST";
}

function getSiteUrl() {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL ||
    "https://by-loopora.vercel.app";
  return (raw.startsWith("http") ? raw : `https://${raw}`).replace(/\/+$/, "");
}

export function buildOrderReceiptEmail(order) {
  const orderId = order.order_id || order.orderNumber || order.id || "ORDER";
  const customerName = order.customer_name || order.customer?.name || "Customer";
  const customerEmail = order.email || order.customer?.email || "";
  const customerPhone = order.phone || order.customer?.phone || "";
  const shippingAddress =
    order.shipping_address ||
    [
      order.customer?.address,
      order.customer?.city,
      order.customer?.state,
      order.customer?.postalCode,
    ]
      .filter(Boolean)
      .join(", ");
  const customerNote = order.customer?.notes || order.notes || "";

  const items = Array.isArray(order.items) ? order.items : [];
  const subtotal = Number(order.subtotal ?? 0);
  const shippingFee = Number(order.shippingFee ?? 0);
  const discount = Number(order.discount ?? 0);
  const total = Number(order.total_amount ?? order.total ?? subtotal + shippingFee - discount);
  const paidAt = formatIst(order.paid_at || order.updated_at || order.created_at);
  const razorpayPaymentId = order.razorpay_payment_id || "—";
  const razorpayOrderId = order.razorpay_order_id || "—";

  const waNumber = String(
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "918329276568"
  ).replace(/\D/g, "");
  const waText = encodeURIComponent(
    `Hi @by.loopora! I have a question about my paid order #${orderId}.`
  );
  const waLink = `https://wa.me/${waNumber}?text=${waText}`;

  const itemRowsHtml = items
    .map((item) => {
      const title = escapeHtml(item.title || item.name || "Crochet Piece");
      const color = item.selectedColor
        ? `<div style="font-size:12px;color:#675950;margin-top:2px;">Color: ${escapeHtml(item.selectedColor)}</div>`
        : "";
      const qty = Number(item.quantity) || 1;
      const unit = Number(item.unitPrice) || 0;
      const lineTotal = unit * qty;
      return `
        <tr>
          <td style="padding:12px 0;border-bottom:1px solid #e5ddd3;font-size:14px;color:#1f1b18;vertical-align:top;">
            <strong>${title}</strong>${color}
          </td>
          <td style="padding:12px 8px;border-bottom:1px solid #e5ddd3;font-size:14px;color:#675950;text-align:center;vertical-align:top;">
            ${qty}
          </td>
          <td style="padding:12px 0;border-bottom:1px solid #e5ddd3;font-size:14px;color:#1f1b18;text-align:right;vertical-align:top;white-space:nowrap;">
            ${formatInr(unit)}
          </td>
          <td style="padding:12px 0 12px 8px;border-bottom:1px solid #e5ddd3;font-size:14px;font-weight:600;color:#1f1b18;text-align:right;vertical-align:top;white-space:nowrap;">
            ${formatInr(lineTotal)}
          </td>
        </tr>`;
    })
    .join("");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Order Receipt #${escapeHtml(orderId)} · by.loopora</title>
</head>
<body style="margin:0;padding:0;background-color:#fcfaf7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1f1b18;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#fcfaf7;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background-color:#ffffff;border:1px solid #e5ddd3;border-radius:16px;overflow:hidden;">
          <!-- Header -->
          <tr>
            <td style="padding:32px 32px 24px;text-align:center;border-bottom:1px solid #e5ddd3;background-color:#fbf8f3;">
              <div style="font-family:Georgia,'Times New Roman',serif;font-style:italic;font-size:30px;font-weight:600;color:#1f1b18;letter-spacing:-0.02em;">by.loopora</div>
              <div style="font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:#8c5a3c;margin-top:6px;">Handmade Crochet Studio</div>
              <p style="font-size:15px;color:#1f1b18;margin:18px 0 0;line-height:1.6;">
                Thank you for your order, <strong>${escapeHtml(customerName)}</strong>! Your payment has been verified and our studio is excited to craft your blooms.
              </p>
            </td>
          </tr>

          <!-- Order Summary Strip -->
          <tr>
            <td style="padding:20px 32px;background-color:#fcfaf7;border-bottom:1px solid #e5ddd3;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td style="font-size:12px;color:#675950;padding-bottom:6px;">Order ID</td>
                  <td style="font-size:12px;color:#675950;padding-bottom:6px;text-align:right;">Status</td>
                </tr>
                <tr>
                  <td style="font-size:16px;font-weight:700;color:#1f1b18;">#${escapeHtml(orderId)}</td>
                  <td style="text-align:right;">
                    <span style="display:inline-block;background-color:#e4ebe0;color:#3f523a;font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;padding:4px 10px;border-radius:999px;">PAID</span>
                  </td>
                </tr>
                <tr>
                  <td style="font-size:12px;color:#675950;padding-top:10px;">${escapeHtml(paidAt)}</td>
                  <td style="font-size:12px;color:#675950;padding-top:10px;text-align:right;">Online via Razorpay</td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Razorpay Payment Details -->
          <tr>
            <td style="padding:24px 32px 0;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#fcfaf7;border:1px solid #e5ddd3;border-radius:12px;padding:16px;">
                <tr>
                  <td style="font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#8c5a3c;font-weight:600;padding-bottom:8px;">Payment Verification</td>
                </tr>
                <tr>
                  <td style="font-size:13px;color:#1f1b18;line-height:1.7;">
                    <strong>Razorpay Payment ID:</strong> ${escapeHtml(razorpayPaymentId)}<br />
                    <strong>Razorpay Order ID:</strong> ${escapeHtml(razorpayOrderId)}<br />
                    <strong>Verification Status:</strong> Verified
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Items Table -->
          <tr>
            <td style="padding:24px 32px 0;">
              <div style="font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#8c5a3c;font-weight:600;margin-bottom:8px;">Items Ordered</div>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <th align="left" style="font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#675950;padding-bottom:8px;border-bottom:1px solid #e5ddd3;">Item</th>
                  <th align="center" style="font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#675950;padding-bottom:8px;border-bottom:1px solid #e5ddd3;">Qty</th>
                  <th align="right" style="font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#675950;padding-bottom:8px;border-bottom:1px solid #e5ddd3;">Unit</th>
                  <th align="right" style="font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#675950;padding-bottom:8px;border-bottom:1px solid #e5ddd3;">Total</th>
                </tr>
                ${itemRowsHtml}
              </table>
            </td>
          </tr>

          <!-- Pricing Breakdown -->
          <tr>
            <td style="padding:16px 32px 0;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="font-size:14px;color:#1f1b18;">
                <tr>
                  <td style="padding:4px 0;color:#675950;">Subtotal</td>
                  <td style="padding:4px 0;text-align:right;">${formatInr(subtotal)}</td>
                </tr>
                <tr>
                  <td style="padding:4px 0;color:#675950;">Shipping</td>
                  <td style="padding:4px 0;text-align:right;">${shippingFee === 0 ? "Free" : formatInr(shippingFee)}</td>
                </tr>
                ${
                  discount > 0
                    ? `<tr>
                        <td style="padding:4px 0;color:#3f523a;">Discount</td>
                        <td style="padding:4px 0;text-align:right;color:#3f523a;">-${formatInr(discount)}</td>
                      </tr>`
                    : ""
                }
                <tr>
                  <td style="padding:12px 0 0;border-top:1px solid #e5ddd3;font-size:16px;font-weight:700;">Total Paid</td>
                  <td style="padding:12px 0 0;border-top:1px solid #e5ddd3;font-size:16px;font-weight:700;text-align:right;">${formatInr(total)}</td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Customer & Shipping Address -->
          <tr>
            <td style="padding:24px 32px 0;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#fcfaf7;border:1px solid #e5ddd3;border-radius:12px;padding:16px;">
                <tr>
                  <td style="font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#8c5a3c;font-weight:600;padding-bottom:8px;">Shipping Details</td>
                </tr>
                <tr>
                  <td style="font-size:13px;color:#1f1b18;line-height:1.6;">
                    <strong>${escapeHtml(customerName)}</strong><br />
                    ${escapeHtml(shippingAddress)}<br />
                    ${customerPhone ? `Phone: ${escapeHtml(customerPhone)}<br />` : ""}
                    ${customerEmail ? `Email: ${escapeHtml(customerEmail)}` : ""}
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          ${
            customerNote
              ? `<tr>
                  <td style="padding:16px 32px 0;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#fbf8f3;border:1px solid #e5ddd3;border-radius:12px;padding:14px 16px;">
                      <tr>
                        <td style="font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#8c5a3c;font-weight:600;padding-bottom:4px;">Gift / Delivery Note</td>
                      </tr>
                      <tr>
                        <td style="font-size:13px;color:#1f1b18;line-height:1.5;">${escapeHtml(customerNote)}</td>
                      </tr>
                    </table>
                  </td>
                </tr>`
              : ""
          }

          <!-- Next Steps & WhatsApp Support -->
          <tr>
            <td style="padding:28px 32px 32px;text-align:center;">
              <p style="font-size:13px;color:#675950;line-height:1.65;margin:0 0 18px;">
                Each bloom is handmade to order in small batches. Typical studio dispatch is <strong>5–12 days</strong>. Care tip: keep away from moisture and dust gently with a soft dry brush.
              </p>
              <a href="${waLink}" style="display:inline-block;background-color:#1e3a2f;color:#fcfaf7;text-decoration:none;font-size:13px;font-weight:600;padding:12px 24px;border-radius:999px;">
                Chat on WhatsApp
              </a>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:18px 32px;background-color:#fbf8f3;border-top:1px solid #e5ddd3;text-align:center;font-size:12px;color:#675950;">
              © ${new Date().getFullYear()} by.loopora · <a href="${getSiteUrl()}" style="color:#8c5a3c;text-decoration:none;">Visit Storefront</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const textLines = [
    `by.loopora — Handmade Crochet Studio`,
    `Order Receipt #${orderId}`,
    `Status: PAID (Online via Razorpay — Verified)`,
    `Date: ${paidAt}`,
    ``,
    `Razorpay Payment ID: ${razorpayPaymentId}`,
    `Razorpay Order ID: ${razorpayOrderId}`,
    ``,
    `Items:`,
    ...items.map(
      (i) =>
        `- ${i.quantity}x ${i.title || i.name}${i.selectedColor ? ` (${i.selectedColor})` : ""} — ${formatInr((Number(i.unitPrice) || 0) * (Number(i.quantity) || 1))}`
    ),
    ``,
    `Subtotal: ${formatInr(subtotal)}`,
    `Shipping: ${shippingFee === 0 ? "Free" : formatInr(shippingFee)}`,
    discount > 0 ? `Discount: -${formatInr(discount)}` : "",
    `Total Paid: ${formatInr(total)}`,
    ``,
    `Shipping Address:`,
    customerName,
    shippingAddress,
    customerPhone ? `Phone: ${customerPhone}` : "",
    customerEmail ? `Email: ${customerEmail}` : "",
    customerNote ? `\nGift/Delivery Note: ${customerNote}` : "",
    ``,
    `Need help? Chat on WhatsApp: ${waLink}`,
  ].filter((l) => l !== "");

  return {
    subject: `Order Confirmed · Receipt #${orderId} — by.loopora`,
    html,
    text: textLines.join("\n"),
  };
}

export function buildAdminOrderAlertEmail(order) {
  const orderId = order.order_id || order.orderNumber || order.id || "ORDER";
  const customerName = order.customer_name || order.customer?.name || "Customer";
  const customerPhone = order.phone || order.customer?.phone || "";
  const customerEmail = order.email || order.customer?.email || "";
  const shippingAddress = order.shipping_address || "";
  const total = Number(order.total_amount ?? order.total ?? 0);
  const adminOrdersUrl = `${getSiteUrl()}/admin/orders`;

  const itemsList = (order.items || [])
    .map(
      (i) =>
        `<li>${i.quantity} × ${escapeHtml(i.title || i.name)}${i.selectedColor ? ` (${escapeHtml(i.selectedColor)})` : ""} — ${formatInr((Number(i.unitPrice) || 0) * (Number(i.quantity) || 1))}</li>`
    )
    .join("");

  const html = `
    <div style="font-family:system-ui,-apple-system,sans-serif;color:#1f1b18;padding:20px;max-width:560px;">
      <h2 style="margin:0 0 8px;">New Paid Order #${escapeHtml(orderId)}</h2>
      <p style="margin:0 0 12px;color:#675950;">Amount: <strong>${formatInr(total)}</strong> · Razorpay Payment ID: <code>${escapeHtml(order.razorpay_payment_id || "—")}</code></p>
      <p style="margin:0 0 6px;"><strong>Customer:</strong> ${escapeHtml(customerName)} (${escapeHtml(customerPhone)}${customerEmail ? `, ${escapeHtml(customerEmail)}` : ""})</p>
      <p style="margin:0 0 12px;"><strong>Shipping:</strong> ${escapeHtml(shippingAddress)}</p>
      <ul style="margin:0 0 16px;padding-left:20px;">${itemsList}</ul>
      <a href="${adminOrdersUrl}" style="display:inline-block;background:#1f1b18;color:#fcfaf7;text-decoration:none;padding:10px 20px;border-radius:999px;font-size:13px;">Open in Studio Admin</a>
    </div>
  `;

  const text = [
    `New Paid Order #${orderId} — ${formatInr(total)}`,
    `Razorpay Payment ID: ${order.razorpay_payment_id || "—"}`,
    `Customer: ${customerName} (${customerPhone})`,
    `Address: ${shippingAddress}`,
    `Open Admin: ${adminOrdersUrl}`,
  ].join("\n");

  return {
    subject: `[New Paid Order] #${orderId} · ${formatInr(total)} — by.loopora`,
    html,
    text,
  };
}
