import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata = {
  title: "Page Not Found",
};

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-lg flex-col items-center justify-center px-6 py-20 text-center">
      <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
        404 · Not Found
      </p>
      <h1 className="mt-3 font-serif text-[36px] font-normal leading-tight text-espresso md:text-[46px]">
        This bloom isn&apos;t <em className="italic text-terracotta-dark">here</em>
      </h1>
      <p className="mt-3 max-w-prose text-[15px] leading-relaxed text-muted">
        The page you&apos;re looking for may have moved or sold out. Explore our
        current small-batch crochet blooms or request a custom piece.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/shop"
          className="group inline-flex min-h-[44px] items-center gap-2 rounded-full bg-espresso px-7 py-3 text-[13px] font-medium uppercase tracking-[0.12em] text-cream transition-colors hover:bg-[#3f2f29]"
        >
          Explore Shop
          <ArrowRight
            className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
            strokeWidth={1.6}
          />
        </Link>
        <Link
          href="/custom"
          className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-espresso px-7 py-3 text-[13px] font-medium uppercase tracking-[0.12em] text-espresso transition-colors hover:bg-sand"
        >
          Request Custom
        </Link>
      </div>
    </div>
  );
}
