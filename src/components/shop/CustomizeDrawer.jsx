"use client";

import { useState } from "react";
import { Check, Copy, MessageCircle, Send } from "lucide-react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { buildWhatsAppUrl } from "@/lib/utils";

export default function CustomizeDrawer({
  open,
  onClose,
  product,
  settings,
}) {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [preferredColors, setPreferredColors] = useState(
    product?.colorOptions?.[0] || ""
  );
  const [sizeOrNotes, setSizeOrNotes] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const composedMessage = `Hi @${
    settings?.instagramHandle || "by.loopora"
  }! I'd love to customize "${product?.title || "a piece"}".\n• Preferred colors: ${
    preferredColors || "Open to suggestions"
  }\n• Notes: ${sizeOrNotes || "Standard sizing"}${
    name ? `\n• Name: ${name}` : ""
  }`;

  const whatsappUrl = buildWhatsAppUrl(
    settings?.whatsappNumber,
    composedMessage
  );

  const handleCopyForInstagram = async () => {
    try {
      await navigator.clipboard.writeText(composedMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback ignored
    }
  };

  const handleSubmitInquiry = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/custom-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          contact,
          productReferenceId: product?.id || "",
          productTitle: product?.title || "",
          preferredColors,
          sizeOrNotes,
          website: honeypot,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(
          data?.details?.message || data?.error || "Please check your details."
        );
        return;
      }
      setSubmittedRef(data.customOrder?.requestNumber || "Submitted");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Customize Colors & Notes"
      subtitle={`Tailor "${product?.title}" to your palette`}
      variant="drawer"
    >
      <div className="space-y-6">
        {submittedRef ? (
          <div className="rounded-2xl border border-line bg-surface p-6 text-center space-y-3">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-sage-soft text-sage-dark">
              <Check className="h-5 w-5" strokeWidth={1.5} />
            </div>
            <h3 className="font-serif text-[22px] text-espresso">
              Request Logged ({submittedRef})
            </h3>
            <p className="text-[14px] text-muted">
              We have received your custom color note and will reach out within
              24–48 hours with yarn swatches and lead time.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmitInquiry} className="space-y-4">
            <input
              type="text"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              className="hidden"
              aria-hidden="true"
            />
            <Input
              id="custom-name"
              label="Your Name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Aanya Sharma"
            />
            <Input
              id="custom-contact"
              label="Email, Phone, or Instagram Handle"
              required
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="@aanya or aanya@example.com"
            />
            <Input
              id="custom-colors"
              label="Preferred Colors"
              required
              value={preferredColors}
              onChange={(e) => setPreferredColors(e.target.value)}
              placeholder="e.g., Terracotta + Oatmeal trim"
            />
            <Textarea
              id="custom-notes"
              label="Size, Strap Length, or Special Notes"
              required
              rows={3}
              value={sizeOrNotes}
              onChange={(e) => setSizeOrNotes(e.target.value)}
              placeholder="Share any sizing tweaks, gift note, or target date..."
            />

            {error && <p className="text-[13px] text-terracotta-dark">{error}</p>}

            <Button
              type="submit"
              disabled={submitting}
              variant="primary"
              className="w-full"
            >
              <Send className="h-4 w-4" strokeWidth={1.5} />
              {submitting ? "Sending Request..." : "Log Custom Inquiry"}
            </Button>
          </form>
        )}

        <div className="border-t border-line pt-5 space-y-3">
          <p className="text-[11px] font-medium uppercase tracking-[0.10em] text-muted">
            Or message the studio directly
          </p>
          <div className="grid grid-cols-1 gap-2.5">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-espresso bg-transparent px-5 py-3 text-[14px] font-medium text-espresso transition-colors hover:bg-sand"
            >
              <MessageCircle className="h-4 w-4" strokeWidth={1.5} />
              Chat on WhatsApp
            </a>
            <button
              type="button"
              onClick={handleCopyForInstagram}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-line bg-surface px-5 py-3 text-[14px] font-medium text-espresso transition-colors hover:bg-sand cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-sage-dark" strokeWidth={1.5} />
                  Copied for Instagram DM
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" strokeWidth={1.5} />
                  Copy Message for Instagram DM
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
