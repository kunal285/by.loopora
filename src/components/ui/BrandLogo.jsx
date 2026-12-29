"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ARTISAN_EASE } from "@/lib/motion-config";

const SIZE_PX = {
  sm: 36,
  md: 42,
  lg: 68,
  xl: 104,
};

const WORDMARK_CLASSES = {
  sm: "text-[20px]",
  md: "text-[22px] sm:text-[24px]",
  lg: "text-[26px]",
  xl: "text-[30px]",
};

export default function BrandLogo({
  variant = "lockup",
  size = "md",
  tone = "dark",
  href = "/",
  priority = false,
  subtext = "",
  brandName = "loopora",
  className = "",
}) {
  const px = SIZE_PX[size] || SIZE_PX.md;
  const wordmarkSize = WORDMARK_CLASSES[size] || WORDMARK_CLASSES.md;
  const textTone = tone === "light" ? "text-cream" : "text-espresso";
  const subtextTone = tone === "light" ? "text-cream/65" : "text-muted";

  const emblem = (
    <motion.div
      whileHover={{ scale: 1.04 }}
      transition={{ duration: 0.35, ease: ARTISAN_EASE }}
      className="shrink-0"
    >
      <Image
        src="/brand/logo.png"
        alt="by.loopora logo"
        width={px}
        height={px}
        priority={priority}
        className={[
          "object-contain shrink-0",
          size === "md" ? "h-9 w-9 sm:h-[42px] sm:w-[42px]" : "",
        ].join(" ")}
      />
    </motion.div>
  );

  const wordmark = (
    <div className={variant === "stacked" ? "text-center" : "text-left"}>
      <span
        className={[
          "block font-serif font-semibold italic leading-none tracking-[-0.02em]",
          wordmarkSize,
          textTone,
        ].join(" ")}
      >
        {brandName}
      </span>
      {subtext && (
        <span
          className={[
            "mt-1 block text-[10px] font-medium uppercase tracking-[0.14em]",
            subtextTone,
          ].join(" ")}
        >
          {subtext}
        </span>
      )}
    </div>
  );

  const content =
    variant === "mark" ? (
      emblem
    ) : variant === "stacked" ? (
      <div
        className={[
          "inline-flex flex-col items-center gap-2.5",
          className,
        ].join(" ")}
      >
        {emblem}
        {wordmark}
      </div>
    ) : (
      <div
        className={["inline-flex items-center gap-2.5", className].join(" ")}
      >
        {emblem}
        {wordmark}
      </div>
    );

  if (!href) {
    return content;
  }

  return (
    <Link
      href={href}
      className="inline-flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-terracotta-dark focus-visible:ring-offset-4 rounded-xl"
    >
      {content}
    </Link>
  );
}
