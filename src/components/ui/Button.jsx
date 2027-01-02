"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ARTISAN_EASE, TAP_SCALE } from "@/lib/motion-config";

const VARIANT_CLASSES = {
  primary:
    "bg-terracotta-dark text-cream hover:bg-[#91432c] border border-transparent shadow-[0_8px_20px_-10px_rgb(166_81_56_/_0.45)]",
  secondary:
    "bg-transparent text-espresso border border-espresso/85 hover:bg-linen hover:border-espresso",
  subtle:
    "bg-linen text-espresso border border-line hover:bg-sand",
  ghost:
    "bg-transparent text-espresso hover:bg-linen border border-transparent",
};

const SIZE_CLASSES = {
  sm: "px-4 py-2 text-[12px] tracking-[0.06em]",
  md: "px-7 py-3.5 text-[13px] tracking-[0.05em]",
  lg: "px-8 py-4 text-[14px] tracking-[0.05em]",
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
    "group/button inline-flex items-center justify-center gap-2 rounded-full font-sans font-medium transition-colors duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed",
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
      whileHover={disabled ? undefined : { y: -1 }}
      whileTap={disabled ? undefined : { scale: TAP_SCALE }}
      transition={{ duration: 0.22, ease: ARTISAN_EASE }}
      className={classes}
      {...props}
    >
      {children}
    </motion.button>
  );
}
