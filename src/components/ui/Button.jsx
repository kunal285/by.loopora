"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { TAP_SCALE } from "@/lib/motion-config";

const VARIANT_CLASSES = {
  primary:
    "bg-terracotta-dark text-cream hover:bg-[#91432c] border border-transparent",
  secondary:
    "bg-transparent text-espresso border border-espresso hover:bg-sand",
  subtle:
    "bg-sand text-espresso border border-line hover:bg-[#e5dacb]",
  ghost:
    "bg-transparent text-espresso hover:bg-sand/70 border border-transparent",
};

const SIZE_CLASSES = {
  sm: "px-4 py-2 text-[13px]",
  md: "px-7 py-3.5 text-[14px]",
  lg: "px-8 py-4 text-[15px]",
};

export default function Button({
  children,
  variant = "primary",
  size = "md",
  href,
  className = "",
  disabled = false,
  type = "button",
  ...props
}) {
  const classes = [
    "inline-flex items-center justify-center gap-2 rounded-full font-sans font-medium tracking-wide transition-colors duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed",
    VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
    SIZE_CLASSES[size] || SIZE_CLASSES.md,
    className,
  ].join(" ");

  if (href) {
    return (
      <Link href={href} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  return (
    <motion.button
      type={type}
      disabled={disabled}
      whileTap={disabled ? undefined : { scale: TAP_SCALE }}
      className={classes}
      {...props}
    >
      {children}
    </motion.button>
  );
}
