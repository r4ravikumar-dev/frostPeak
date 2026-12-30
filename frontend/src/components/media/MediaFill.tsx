import Image from "next/image";
import type { SiteMediaItem } from "@/lib/siteMedia";

/**
 * A staff-added photo or video filling its (relative, sized) parent, like next/image `fill`.
 * Videos play muted and looped, inline, and stay still for people who ask for less motion
 * (they get the first frame; the controls let them play it).
 */
export function MediaFill({
  item,
  sizes = "100vw",
  priority = false,
  className = "object-cover",
}: {
  item: Pick<SiteMediaItem, "kind" | "src" | "alt">;
  sizes?: string;
  priority?: boolean;
  className?: string;
}) {
  if (item.kind === "VIDEO") {
    return (
      <video
        src={item.src}
        aria-label={item.alt || undefined}
        autoPlay
        muted
        loop
        playsInline
        preload={priority ? "auto" : "metadata"}
        className={`absolute inset-0 h-full w-full motion-reduce:[animation:none] ${className}`}
      />
    );
  }
  return <Image src={item.src} alt={item.alt} fill priority={priority} sizes={sizes} quality={85} className={className} />;
}
