import Image from "next/image";

export default function AutoHeroSlider({ slides = [] }) {
  const activeSlide = slides[0];

  if (!activeSlide?.imageUrl) {
    return (
      <div className="flex aspect-square w-full max-w-[460px] flex-col items-center justify-center rounded-t-full rounded-b-2xl border border-line bg-sand p-10 text-center">
        <span className="font-serif text-[34px] italic text-espresso/75">
          loopora
        </span>
        <span className="mt-2 text-[12px] uppercase tracking-[0.12em] text-muted">
          Small-Batch Fiber Studio
        </span>
      </div>
    );
  }

  return (
    <div className="relative aspect-square w-full max-w-[460px] overflow-hidden rounded-t-full rounded-b-2xl border border-line bg-surface">
      <Image
        src={activeSlide.imageUrl}
        alt={activeSlide.title || "by.loopora handmade bloom"}
        fill
        priority
        sizes="(max-width: 1024px) 100vw, 460px"
        className="object-cover object-center"
      />
    </div>
  );
}
