import Image from "next/image";

/**
 * Frost Peak mark: a snow-capped double peak with a snowflake (emblem-*.svg, 2026-12), the brand's
 * own mark. A logo is a brand asset, so it keeps its own ink instead of theme tokens.
 *
 * `size` is the height; the mark is square.
 * variant:
 *   default / dark  charcoal (#1a1917) for light surfaces
 *   white           for dark surfaces and photos
 *   emblem / gold   champagne brass (#9a8254)
 */
const EMBLEM_RATIO = 1;
const EMBLEM_SRC = {
  default: "/media/brand/emblem-ink.svg",
  dark: "/media/brand/emblem-ink.svg",
  white: "/media/brand/emblem-white.svg",
  emblem: "/media/brand/emblem-gold.svg",
  gold: "/media/brand/emblem-gold.svg",
} as const;

export function BrandMark({ size = 36, variant = "default", alt = "Frost Peak" }: { size?: number; variant?: keyof typeof EMBLEM_SRC; alt?: string }) {
  return (
    <Image
      src={EMBLEM_SRC[variant]}
      alt={alt}
      width={Math.round(size * EMBLEM_RATIO)}
      height={size}
      className="shrink-0 object-contain"
      priority
      unoptimized
    />
  );
}

/** "FROST PEAK" set in the serif display face, widely spaced capitals. `size` is the cap height. */
export function BrandWordmark({ size = 14, variant = "ink", alt = "Frost Peak" }: { size?: number; variant?: "ink" | "white"; alt?: string }) {
  return (
    <span
      role="img"
      aria-label={alt}
      className={`fs-wordmark ${variant === "white" ? "text-white" : "text-obsidian-900"}`}
      style={{ fontSize: Math.round(size * 1.4) }}
    >
      Frost Peak
    </span>
  );
}

/**
 * Stacked lockup: the mark above "FROST PEAK" and an optional "Canadian Rockies" line.
 * `height` is the mark's height; the name scales with it.
 */
export function BrandLogo({
  height = 64,
  variant = "ink",
  alt = "Frost Peak, explore the Canadian Rockies",
  tagline = true,
}: {
  height?: number;
  variant?: "ink" | "white";
  alt?: string;
  /** Kept for callers; the lockup has no image to preload. */
  priority?: boolean;
  /** false: mark and "FROST PEAK" only. */
  tagline?: boolean;
}) {
  const white = variant === "white";
  return (
    <span role="img" aria-label={alt} className="inline-flex flex-col items-center">
      <BrandMark size={Math.round(height * 0.55)} variant={white ? "white" : "dark"} alt="" />
      <span aria-hidden="true" className={`fs-wordmark mt-2 ${white ? "text-white" : "text-obsidian-900"}`} style={{ fontSize: Math.round(height * 0.26) }}>
        Frost Peak
      </span>
      {tagline && (
        <span
          aria-hidden="true"
          className={`mt-1.5 uppercase ${white ? "text-white/70" : "text-obsidian-600"}`}
          style={{ fontSize: Math.max(9, Math.round(height * 0.11)), letterSpacing: "0.3em" }}
        >
          Canadian Rockies
        </span>
      )}
    </span>
  );
}
