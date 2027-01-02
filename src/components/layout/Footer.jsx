"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Check, Loader2, MessageCircle } from "lucide-react";
import InstagramIcon from "@/components/ui/InstagramIcon";
import BrandLogo from "@/components/ui/BrandLogo";
import Reveal from "@/components/motion/Reveal";
import { ARTISAN_EASE, DURATION, TAP_SCALE } from "@/lib/motion-config";
import { buildInstagramProfileUrl, buildWhatsAppUrl } from "@/lib/utils";

export default function Footer({ settings }) {
  const [email, setEmail] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const [feedback, setFeedback] = useState("");

  const brandName = settings?.brandName || "loopora";
  const instagramHandle = settings?.instagramHandle || "by.loopora";
  const whatsappUrl = buildWhatsAppUrl(
    settings?.whatsappNumber,
    "Hi by.loopora! I'd love to ask about a piece."
  );
  const instagramUrl = buildInstagramProfileUrl(instagramHandle);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("loading");
    setFeedback("");

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, website: honeypot }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setFeedback(
          data.error || "Could not subscribe. Please check your email."
        );
        return;
      }
      setStatus("success");
      setFeedback(data.message || "You're on the studio list.");
      setEmail("");
    } catch {
      setStatus("error");
      setFeedback("Network error. Please try again.");
    }
  };

  return (
    <footer className="bg-[#2A1F1B] text-[#F7F2EA]">
      <div className="mx-auto max-w-[1380px] px-5 py-16 md:px-10 md:py-20">
        <Reveal className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-12">
          {/* Column 1: Brand & Bio */}
          <div className="space-y-4">
            <BrandLogo
              variant="lockup"
              size="lg"
              tone="light"
              brandName={brandName}
              subtext="crochet blooms"
            />
            <p className="max-w-xs text-[14px] leading-relaxed text-[#F7F2EA]/75">
              Small-batch handmade crochet blooms and custom flower arrangements
              crafted loop by loop in soft cotton yarn.
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div className="space-y-3">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#F7F2EA]/60">
              Quick Links
            </p>
            <ul className="space-y-2.5 text-[14px] text-[#F7F2EA]/85">
              <li>
                <Link href="/" className="transition-colors hover:text-[#F7F2EA]">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/shop" className="transition-colors hover:text-[#F7F2EA]">
                  Shop All Blooms
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=crochet-pots"
                  className="transition-colors hover:text-[#F7F2EA]"
                >
                  Crochet Pots
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=single-stems"
                  className="transition-colors hover:text-[#F7F2EA]"
                >
                  Single Stems
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Care & Custom Orders */}
          <div className="space-y-3">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#F7F2EA]/60">
              Care & Custom
            </p>
            <ul className="space-y-2.5 text-[14px] text-[#F7F2EA]/85">
              <li>
                <Link href="/custom" className="transition-colors hover:text-[#F7F2EA]">
                  Custom Bouquets
                </Link>
              </li>
              <li>
                <Link href="/story" className="transition-colors hover:text-[#F7F2EA]">
                  Our Story
                </Link>
              </li>
              <li>
                <Link
                  href="/story#care"
                  className="transition-colors hover:text-[#F7F2EA]"
                >
                  Yarn Care Guide
                </Link>
              </li>
              <li>
                <Link
                  href="/story#lead-times"
                  className="transition-colors hover:text-[#F7F2EA]"
                >
                  Shipping & Lead Times
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact / WhatsApp & Newsletter */}
          <div className="space-y-4">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#F7F2EA]/60">
              Contact & Updates
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[#F7F2EA]/25 px-3.5 py-1.5 text-[13px] text-[#F7F2EA] transition-colors hover:bg-[#F7F2EA]/10"
              >
                <InstagramIcon className="h-4 w-4" />
                @{instagramHandle.replace(/^@/, "")}
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[#F7F2EA]/25 px-3.5 py-1.5 text-[13px] text-[#F7F2EA] transition-colors hover:bg-[#F7F2EA]/10"
              >
                <MessageCircle className="h-4 w-4" strokeWidth={1.5} />
                WhatsApp
              </a>
            </div>
            <form onSubmit={handleSubscribe} className="mt-3 flex gap-2">
              <input
                type="text"
                name="website"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                className="hidden"
                aria-hidden="true"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status === "success" || status === "error") {
                    setStatus("idle");
                  }
                }}
                placeholder="you@example.com"
                aria-label="Email address for studio newsletter"
                className="w-full rounded-full border border-cream/25 bg-cream/10 px-4 py-2.5 text-[14px] text-cream placeholder:text-cream/50 focus:border-cream focus:outline-none"
              />
              <motion.button
                type="submit"
                whileTap={{ scale: TAP_SCALE }}
                disabled={status === "loading"}
                className="inline-flex min-w-[84px] shrink-0 items-center justify-center rounded-full bg-terracotta-dark px-5 py-2.5 text-[13px] font-medium text-cream transition-colors hover:bg-terracotta cursor-pointer disabled:opacity-60"
              >
                <AnimatePresence mode="wait" initial={false}>
                  {status === "loading" ? (
                    <motion.span
                      key="loading"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.15 }}
                      className="inline-flex items-center gap-1"
                    >
                      <Loader2 className="h-4 w-4 animate-spin" />
                    </motion.span>
                  ) : status === "success" ? (
                    <motion.span
                      key="success"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2, ease: ARTISAN_EASE }}
                      className="inline-flex items-center gap-1 text-sage-soft"
                    >
                      <Check className="h-4 w-4" strokeWidth={2} />
                      Joined
                    </motion.span>
                  ) : (
                    <motion.span
                      key="idle"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.15 }}
                    >
                      Join
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            </form>
            <AnimatePresence>
              {feedback && (
                <motion.p
                  key="newsletter-feedback"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: DURATION.fast, ease: ARTISAN_EASE }}
                  className={[
                    "text-[13px]",
                    status === "error" ? "text-[#f2a896]" : "text-sage-soft",
                  ].join(" ")}
                >
                  {feedback}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </Reveal>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-cream/15 pt-8 text-[12px] text-cream/60 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {brandName} (@
            {instagramHandle.replace(/^@/, "")}). Handcrafted in small batches.
          </p>
          <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.08em] text-cream/75">
            <span className="rounded-full border border-cream/20 px-2.5 py-0.5">
              Razorpay
            </span>
            <span className="rounded-full border border-cream/20 px-2.5 py-0.5">
              UPI
            </span>
            <span className="rounded-full border border-cream/20 px-2.5 py-0.5">
              Cards
            </span>
            <span className="rounded-full border border-cream/20 px-2.5 py-0.5">
              WhatsApp Order
            </span>
            <Link
              href="/admin"
              className="ml-2 transition-colors hover:text-cream"
            >
              Studio Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
