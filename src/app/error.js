"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RotateCcw } from "lucide-react";

export default function GlobalError({ error, reset }) {
  useEffect(() => {
    if (error) {
      console.error("Storefront error boundary:", error);
    }
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[65vh] max-w-lg flex-col items-center justify-center px-6 py-20 text-center">
      <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
        Something went wrong
      </p>
      <h1 className="mt-3 font-serif text-[34px] font-normal leading-tight text-espresso md:text-[42px]">
        We hit a gentle <em className="italic text-terracotta-dark">snag</em>
      </h1>
      <p className="mt-3 max-w-prose text-[15px] leading-relaxed text-muted">
        This page ran into a temporary error. You can try reloading it or head
        back to the studio shop.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-espresso px-7 py-3 text-[13px] font-medium uppercase tracking-[0.12em] text-cream transition-colors hover:bg-[#3f2f29] cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" strokeWidth={1.6} />
          Try Again
        </button>
        <Link
          href="/shop"
          className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-espresso px-7 py-3 text-[13px] font-medium uppercase tracking-[0.12em] text-espresso transition-colors hover:bg-sand"
        >
          Browse Shop
        </Link>
      </div>
    </div>
  );
}
