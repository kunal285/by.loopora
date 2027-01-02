"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { Flower2, ImagePlus, MessageCircle, Send, X } from "lucide-react";
import Button from "@/components/ui/Button";
import { StaggerGroup, StaggerItem } from "@/components/motion/StaggerGroup";
import { ARTISAN_EASE, DURATION } from "@/lib/motion-config";
import { buildWhatsAppUrl } from "@/lib/utils";

const LABEL_CLASS =
  "block text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#4A3B34]";
const INPUT_CLASS =
  "w-full rounded-xl border border-[#DFD3C3] bg-white/90 px-4 py-3 text-[15px] text-[#2A1F1B] placeholder:text-[#6B5B51]/50 transition-colors focus:border-[#C06C52] focus:outline-none focus:ring-2 focus:ring-[#C06C52]/15";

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
      <div className="mx-auto max-w-[560px] rounded-3xl border border-[#E3D8C8] bg-[#FAF6F0]/95 p-8 text-center shadow-[0_20px_60px_-20px_rgba(42,31,27,0.12)] backdrop-blur-sm md:p-10">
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
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#6B5B51]">
              Request Received · {submittedRequest.requestNumber}
            </p>
            <h2 className="mt-2 font-serif text-[32px] font-medium text-[#2A1F1B]">
              We&apos;ve saved your custom brief
            </h2>
          </StaggerItem>
          <StaggerItem>
            <p className="text-[15px] leading-relaxed text-[#6B5B51]">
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
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#1E3A2F] px-7 py-3 text-[14px] font-medium text-white transition-colors hover:bg-[#172d24]"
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

  // Always show 3 clean preview slots beside the "+ Add photo" button (or 4 uploaded photos)
  const emptyPlaceholderCount = Math.max(0, 3 - referenceImageUrls.length);

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto max-w-[560px] space-y-5 rounded-3xl border border-[#E3D8C8] bg-[#FAF6F0]/95 p-7 shadow-[0_20px_60px_-20px_rgba(42,31,27,0.12)] backdrop-blur-sm md:p-10"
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
        <div className="space-y-1.5">
          <label htmlFor="req-name" className={LABEL_CLASS}>
            Your Name
          </label>
          <input
            id="req-name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Meera Nair"
            className={INPUT_CLASS}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="req-contact" className={LABEL_CLASS}>
            Email, WhatsApp, or IG Handle
          </label>
          <input
            id="req-contact"
            required
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="@meera or email"
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="req-colors" className={LABEL_CLASS}>
          Preferred Color Palette
        </label>
        <input
          id="req-colors"
          required
          value={preferredColors}
          onChange={(e) => setPreferredColors(e.target.value)}
          placeholder="e.g., Warm terracotta, cream, and dried sage trim"
          className={INPUT_CLASS}
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="req-notes" className={LABEL_CLASS}>
          Bloom Style, Bouquet Size & Details
        </label>
        <textarea
          id="req-notes"
          required
          rows={4}
          value={sizeOrNotes}
          onChange={(e) => setSizeOrNotes(e.target.value)}
          placeholder="Describe your flower pot or bouquet idea, stem count, wrapping style, or gifting occasion..."
          className={`${INPUT_CLASS} resize-y`}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="req-budget" className={LABEL_CLASS}>
            Approximate Budget (Optional)
          </label>
          <input
            id="req-budget"
            value={budgetRange}
            onChange={(e) => setBudgetRange(e.target.value)}
            placeholder="e.g., ₹500 – ₹1,500"
            className={INPUT_CLASS}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="req-date" className={LABEL_CLASS}>
            Target Date (Optional)
          </label>
          <input
            id="req-date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            placeholder="e.g., Mid-next month"
            className={INPUT_CLASS}
          />
        </div>
      </div>

      {/* Reference Photo Slots */}
      <div className="space-y-2.5 pt-1">
        <label className={LABEL_CLASS}>
          Reference Photos (Optional, up to 4)
        </label>

        <div className="grid grid-cols-4 gap-3">
          <AnimatePresence>
            {referenceImageUrls.map((url, idx) => (
              <motion.div
                key={url}
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: DURATION.fast, ease: ARTISAN_EASE }}
                className="relative aspect-square overflow-hidden rounded-xl border border-[#E3D8C8] bg-[#EFE6D8]"
              >
                <Image
                  src={url}
                  alt={`Reference ${idx + 1}`}
                  fill
                  sizes="110px"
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
                  className="absolute right-1.5 top-1.5 rounded-full bg-[#2A1F1B]/80 p-1 text-[#F7F2EA] cursor-pointer"
                >
                  <X className="h-3 w-3" strokeWidth={2} />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>

          {referenceImageUrls.length < 4 && (
            <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-[#C9B8A3] bg-white/75 text-center text-[11px] font-medium text-[#6B5B51] transition-colors hover:border-[#C06C52] hover:text-[#2A1F1B]">
              <ImagePlus className="h-4 w-4" strokeWidth={1.5} />
              <span>{uploading ? "Uploading..." : "+ Add photo"}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                disabled={uploading}
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          )}

          {Array.from({ length: emptyPlaceholderCount }).map((_, idx) => (
            <div
              key={`placeholder-${idx}`}
              aria-hidden="true"
              className="flex aspect-square items-center justify-center rounded-xl border border-[#E3D8C8] bg-[#F4EFE6]/70 text-[#B8A896]"
            >
              <Flower2 className="h-4 w-4" strokeWidth={1.3} />
            </div>
          ))}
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
            className="text-[14px] text-[#9E4B33]"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>

      <button
        type="submit"
        disabled={submitting || uploading}
        className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#B55B40] py-3.5 text-[14px] font-medium text-white shadow-sm transition-all duration-200 hover:bg-[#9E4B33] cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
      >
        <Send className="h-4 w-4" strokeWidth={1.6} />
        {submitting ? "Submitting Request..." : "Submit Custom Request"}
      </button>
    </form>
  );
}
