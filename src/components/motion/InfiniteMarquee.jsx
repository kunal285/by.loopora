"use client";

export default function InfiniteMarquee({
  children,
  speedSeconds = 30,
  direction = "left",
  pauseOnHover = true,
  className = "",
}) {
  return (
    <div
      className={[
        "overflow-hidden select-none",
        pauseOnHover ? "marquee-pause" : "",
        className,
      ].join(" ")}
    >
      <div
        style={{ "--marquee-duration": `${speedSeconds}s` }}
        className={[
          "marquee-track",
          direction === "right" ? "marquee-track-reverse" : "",
        ].join(" ")}
      >
        <div className="flex shrink-0 items-center">{children}</div>
        <div className="flex shrink-0 items-center" aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  );
}
