"use client";

import Image from "next/image";
import InstagramIcon from "@/components/ui/InstagramIcon";
import Reveal from "@/components/motion/Reveal";
import { StaggerGroup, StaggerItem } from "@/components/motion/StaggerGroup";
import { buildInstagramProfileUrl } from "@/lib/utils";

export default function InstagramStrip({ settings }) {
  const handle = settings?.instagramHandle || "by.loopora";
  const profileUrl = buildInstagramProfileUrl(handle);
  const gallery = Array.isArray(settings?.instagramGallery)
    ? settings.instagramGallery.slice(0, 6)
    : [];

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
      <Reveal className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.10em] text-muted">
            Studio Journal
          </p>
          <h2 className="mt-1 font-serif text-[28px] font-medium leading-[1.2] text-espresso md:text-[36px]">
            @{handle.replace(/^@/, "")}
          </h2>
        </div>
        <a
          href={profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 border-b border-espresso pb-1 text-[14px] font-medium text-espresso transition-colors hover:border-terracotta-dark hover:text-terracotta-dark"
        >
          <InstagramIcon className="h-4 w-4" />
          Follow on Instagram
        </a>
      </Reveal>

      {gallery.length > 0 ? (
        <StaggerGroup
          stagger={0.06}
          className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6"
        >
          {gallery.map((tile, idx) => (
            <StaggerItem key={tile.imageUrl + idx}>
              <a
                href={tile.postUrl || profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative block aspect-square overflow-hidden rounded-xl bg-sand"
              >
                <Image
                  src={tile.imageUrl}
                  alt={tile.caption || `@${handle} studio post`}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                />
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-espresso/55 p-3 text-center text-cream opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <InstagramIcon className="h-5 w-5" />
                  {tile.caption && (
                    <span className="mt-1.5 line-clamp-2 text-[11px] leading-snug">
                      {tile.caption}
                    </span>
                  )}
                </div>
              </a>
            </StaggerItem>
          ))}
        </StaggerGroup>
      ) : (
        <Reveal>
          <a
            href={profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between rounded-2xl border border-line bg-surface px-6 py-8 transition-colors hover:bg-sand/50"
          >
            <div>
              <p className="font-serif text-[20px] text-espresso">
                See daily studio stitches & work-in-progress reels
              </p>
              <p className="mt-1 text-[14px] text-muted">
                Curated gallery tiles can be added anytime in Studio Admin →
                Settings.
              </p>
            </div>
            <InstagramIcon className="h-6 w-6 shrink-0 text-terracotta-dark" />
          </a>
        </Reveal>
      )}
    </section>
  );
}
