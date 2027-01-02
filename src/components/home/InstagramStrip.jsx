"use client";

import Image from "next/image";
import { ArrowRight } from "lucide-react";
import InstagramIcon from "@/components/ui/InstagramIcon";
import Reveal from "@/components/motion/Reveal";
import { StaggerGroup, StaggerItem } from "@/components/motion/StaggerGroup";
import { buildInstagramProfileUrl } from "@/lib/utils";

const STUDIO_PREVIEW_TILES = [
  { imageUrl: "/seed-images/tulip-pot.png", caption: "Tulip Pot · Pink & Peach" },
  { imageUrl: "/seed-images/sunflower-pot.png", caption: "Sunflower Pot" },
  { imageUrl: "/seed-images/rose-pot.png", caption: "Classic Red Rose Pot" },
  { imageUrl: "/seed-images/rose-stem.png", caption: "Single Rose Stem" },
  { imageUrl: "/seed-images/sunflower-stem.png", caption: "Single Sunflower Stem" },
  { imageUrl: "/seed-images/tulip-stem.png", caption: "Blush Pink Tulip Stem" },
];

export default function InstagramStrip({ settings }) {
  const handle = settings?.instagramHandle || "by.loopora";
  const profileUrl = buildInstagramProfileUrl(handle);
  const configured = Array.isArray(settings?.instagramGallery)
    ? settings.instagramGallery.slice(0, 6)
    : [];
  const tiles = configured.length > 0 ? configured : STUDIO_PREVIEW_TILES;

  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 md:py-28 lg:px-8">
      <Reveal className="mb-12 flex flex-col items-start justify-between gap-6 border-b border-[#E3D8C8] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#675950]">
            Studio Journal
          </p>
          <h2 className="mt-2 font-serif text-4xl font-normal tracking-[-0.02em] text-[#2A1F1B] md:text-5xl">
            @{handle.replace(/^@/, "")}
          </h2>
        </div>
        <a
          href={profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex items-center gap-2.5 rounded-full bg-[#2A1F1B] px-7 py-3.5 text-[12px] font-medium uppercase tracking-[0.14em] text-[#F7F2EA] transition-colors hover:bg-[#3f2f29]"
        >
          <InstagramIcon className="h-4 w-4" />
          <span>Follow @{handle.replace(/^@/, "")}</span>
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
            strokeWidth={1.6}
          />
        </a>
      </Reveal>

      <StaggerGroup
        stagger={0.07}
        className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7"
      >
        {tiles.map((tile, idx) => (
          <StaggerItem key={tile.imageUrl + idx}>
            <a
              href={tile.postUrl || profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative block aspect-[4/5] overflow-hidden rounded-2xl bg-[#EFE6D8]"
            >
              <Image
                src={tile.imageUrl}
                alt={tile.caption || `@${handle} studio post`}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-[#2A1F1B]/75 via-[#2A1F1B]/10 to-transparent p-5 text-[#F7F2EA] opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.14em]">
                  <InstagramIcon className="h-3.5 w-3.5" />
                  <span>{tile.caption || "View on Instagram"}</span>
                </div>
              </div>
            </a>
          </StaggerItem>
        ))}
      </StaggerGroup>
    </section>
  );
}
