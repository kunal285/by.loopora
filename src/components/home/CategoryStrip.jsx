"use client";

import Image from "next/image";
import Link from "next/link";
import { Layers } from "lucide-react";
import EmptyState from "@/components/ui/EmptyState";
import Reveal from "@/components/motion/Reveal";
import { StaggerGroup, StaggerItem } from "@/components/motion/StaggerGroup";

export default function CategoryStrip({ categories = [] }) {
  const visible = categories.slice(0, 4);

  return (
    <section
      id="collections"
      className="mx-auto max-w-7xl scroll-mt-20 px-4 py-16 sm:px-6 md:py-24 lg:px-8"
    >
      <Reveal className="mb-10 flex items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
            Collections
          </p>
          <h2 className="mt-1 font-serif text-[28px] font-medium leading-[1.2] text-espresso md:text-[36px]">
            Shop by Craft
          </h2>
        </div>
        <Link
          href="/shop"
          className="border-b border-terracotta-dark pb-1 text-[14px] font-medium text-terracotta-dark transition-opacity hover:opacity-80"
        >
          View all
        </Link>
      </Reveal>

      {visible.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="Collections arriving soon"
          description="Categories added in the studio dashboard will appear here."
          actionLabel="Browse Shop"
          actionHref="/shop"
        />
      ) : (
        <StaggerGroup
          stagger={0.07}
          className={
            visible.length <= 2
              ? "mx-auto grid max-w-3xl grid-cols-2 gap-5 sm:gap-8"
              : "grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-4"
          }
        >
          {visible.map((cat) => (
            <StaggerItem key={cat.id || cat.slug}>
              <Link
                href={`/shop?category=${encodeURIComponent(cat.slug)}`}
                className="group block text-center"
              >
                <div className="relative aspect-square w-full overflow-hidden rounded-t-full rounded-b-2xl border border-line bg-surface">
                  {cat.imageUrl ? (
                    <Image
                      src={cat.imageUrl}
                      alt={cat.name}
                      fill
                      sizes="(max-width: 768px) 50vw, 25vw"
                      className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center p-4">
                      <span className="font-serif text-[20px] italic text-espresso/65">
                        {cat.name}
                      </span>
                    </div>
                  )}
                </div>
                <span className="relative mt-3 inline-block pb-1 font-sans text-[15px] font-medium text-espresso transition-colors group-hover:text-terracotta-dark">
                  {cat.name}
                  <span className="absolute bottom-0 left-0 h-[1px] w-full origin-left scale-x-0 bg-terracotta-dark transition-transform duration-300 ease-out group-hover:scale-x-100" />
                </span>
              </Link>
            </StaggerItem>
          ))}
        </StaggerGroup>
      )}
    </section>
  );
}
