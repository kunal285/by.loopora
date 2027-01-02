"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { ImagePlus, MessageCircle, Send, X } from "lucide-react";
import Button from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { StaggerGroup, StaggerItem } from "@/components/motion/StaggerGroup";
import { ARTISAN_EASE, DURATION } from "@/lib/motion-config";
import { buildWhatsAppUrl } from "@/lib/utils";

export default function CustomOrderClient({ settings }) {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [preferredColors, setPreferredColors] = useState("");
  const [sizeOrNotes, setSizeOrNotes] = useState("");
  const [budgetRange, setBudgetRange] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [referenceImageUrls, setReferenceImageUrls] = useState([]);
  const [honeypot, setHoneypot] = useState("");

  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submittedRequest, setSubmittedRequest] = useState(null);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (referenceImageUrls.length >= 4) {
      setError("You can attach up to 4 reference photos.");
      return;
    }

    setUploading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "custom-requests");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to upload reference image.");
        return;
      }
      setReferenceImageUrls((prev) => [...prev, data.url]);
    } catch {
      setError("Image upload failed. Please try again.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSubmit = async (e) => {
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
          preferredColors,
          sizeOrNotes,
          budgetRange,
          targetDate,
          referenceImageUrls,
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
      setSubmittedRequest(data.customOrder);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedRequest) {
    const waUrl = buildWhatsAppUrl(
      settings?.whatsappNumber,
      `Hi by.loopora! I just submitted custom request ${submittedRequest.requestNumber} (${name}). Preferred colors: ${preferredColors}.`
    );

    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-line bg-surface p-8 text-center md:p-12">
        <StaggerGroup immediate stagger={0.08} className="space-y-5">
          <StaggerItem>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-sage-soft text-sage-dark">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-6 w-6"
                aria-hidden="true"
              >
                <motion.path
                  d="M5 13l4 4L19 7"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.5, delay: 0.1, ease: ARTISAN_EASE }}
                />
              </svg>
            </div>
          </StaggerItem>
          <StaggerItem>
            <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted">
              Request Received · {submittedRequest.requestNumber}
            </p>
            <h2 className="mt-2 font-serif text-[32px] font-medium text-espresso">
              We&apos;ve saved your custom brief
            </h2>
          </StaggerItem>
          <StaggerItem>
            <p className="text-[15px] leading-relaxed text-muted">
              Our studio reviews bespoke requests within 24–48 hours and will
              follow up with yarn swatches, exact pricing, and lead time.
            </p>
          </StaggerItem>
          <StaggerItem>
            <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:justify-center">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-terracotta-dark px-7 py-3.5 text-[14px] font-medium text-cream transition-colors hover:bg-[#91432c]"
              >
                <MessageCircle className="h-4 w-4" strokeWidth={1.5} />
                Share on WhatsApp
              </a>
              <Button href="/shop" variant="secondary">
                Back to Shop
              </Button>
            </div>
          </StaggerItem>
        </StaggerGroup>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto max-w-2xl space-y-6 rounded-2xl border border-line bg-surface p-6 sm:p-10"
    >
      <input
        type="text"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Input
          id="req-name"
          label="Your Name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Meera Nair"
        />
        <Input
          id="req-contact"
          label="Email, WhatsApp, or IG Handle"
          required
          value={contact}
          onChange={(e) => setContact(e.target.value)}
          placeholder="@meera or meera@example.com"
        />
      </div>

      <Input
        id="req-colors"
        label="Preferred Color Palette"
        required
        value={preferredColors}
        onChange={(e) => setPreferredColors(e.target.value)}
        placeholder="e.g., Warm terracotta, cream, and dried sage trim"
      />

      <Textarea
        id="req-notes"
        label="Bloom Style, Bouquet Size & Details"
        required
        rows={4}
        value={sizeOrNotes}
        onChange={(e) => setSizeOrNotes(e.target.value)}
        placeholder="Describe your flower pot or bouquet idea, stem count, wrapping style, or gifting occasion..."
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Input
          id="req-budget"
          label="Approximate Budget (Optional)"
          value={budgetRange}
          onChange={(e) => setBudgetRange(e.target.value)}
          placeholder="e.g., ₹1,500 – ₹3,000"
        />
        <Input
          id="req-date"
          label="Target Date (Optional)"
          value={targetDate}
          onChange={(e) => setTargetDate(e.target.value)}
          placeholder="e.g., Mid-next month"
        />
      </div>

      {/* Reference Image Upload */}
      <div className="space-y-3">
        <label className="block text-[12px] font-medium uppercase tracking-[0.08em] text-muted">
          Reference Photos (Optional, up to 4)
        </label>

        <div className="flex flex-wrap items-center gap-3">
          <AnimatePresence>
            {referenceImageUrls.map((url, idx) => (
              <motion.div
                key={url}
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: DURATION.fast, ease: ARTISAN_EASE }}
                className="relative h-20 w-20 overflow-hidden rounded-xl border border-line bg-sand"
              >
                <Image
                  src={url}
                  alt={`Reference ${idx + 1}`}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
                <button
                  type="button"
                  onClick={() =>
                    setReferenceImageUrls((prev) =>
                      prev.filter((_, i) => i !== idx)
                    )
                  }
                  aria-label="Remove reference image"
                  className="absolute right-1 top-1 rounded-full bg-espresso/80 p-1 text-cream cursor-pointer"
                >
                  <X className="h-3 w-3" strokeWidth={2} />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>

          {referenceImageUrls.length < 4 && (
            <label className="flex h-20 w-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-line bg-cream text-[12px] text-muted transition-colors hover:border-espresso hover:text-espresso">
              <ImagePlus className="h-4 w-4" strokeWidth={1.5} />
              <span>{uploading ? "Uploading..." : "Add photo"}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                disabled={uploading}
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          )}
        </div>
      </div>

      <AnimatePresence>
        {error && (
          <motion.p
            key="custom-error"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: DURATION.fast, ease: ARTISAN_EASE }}
            className="text-[14px] text-terracotta-dark"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>

      <Button
        type="submit"
        disabled={submitting || uploading}
        variant="primary"
        className="w-full"
      >
        <Send className="h-4 w-4" strokeWidth={1.5} />
        {submitting ? "Submitting Request..." : "Submit Custom Request"}
      </Button>
    </form>
  );
}
