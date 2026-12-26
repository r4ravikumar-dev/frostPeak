import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, BadgeCheck, Compass, MessageSquareQuote, Sparkles, Star, Trophy, Users } from "lucide-react";

/** Ornate vector corner flourish for classical certificate / award showcase framing */
function AwardCorner({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 44 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M 3 41 V 12 C 3 7.029 7.029 3 12 3 H 41"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M 9 41 V 16 C 9 12.134 12.134 9 16 9 H 41"
        stroke="currentColor"
        strokeWidth="0.75"
        strokeDasharray="2.5 2.5"
      />
      <path
        d="M 17 17 L 20 13 L 23 17 L 20 21 Z"
        fill="currentColor"
      />
      <circle cx="28" cy="9" r="1.25" fill="currentColor" />
      <circle cx="9" cy="28" r="1.25" fill="currentColor" />
    </svg>
  );
}

/** Subtle guilloche rosette watermark in the background of the showcase */
function AwardRosette({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="100" cy="100" r="95" stroke="currentColor" strokeWidth="0.75" strokeDasharray="3 3" />
      <circle cx="100" cy="100" r="82" stroke="currentColor" strokeWidth="0.5" />
      <circle cx="100" cy="100" r="68" stroke="currentColor" strokeWidth="0.75" strokeDasharray="2 4" />
      <circle cx="100" cy="100" r="54" stroke="currentColor" strokeWidth="0.5" />
      {Array.from({ length: 16 }).map((_, i) => (
        <line
          key={i}
          x1="100"
          y1="18"
          x2="100"
          y2="182"
          stroke="currentColor"
          strokeWidth="0.5"
          transform={`rotate(${i * 11.25} 100 100)`}
        />
      ))}
      <circle cx="100" cy="100" r="28" stroke="currentColor" strokeWidth="1" />
      <polygon
        points="100,78 106,94 122,100 106,106 100,122 94,106 78,100 94,94"
        fill="currentColor"
      />
    </svg>
  );
}

// Company-wide figures (supplied by Frost Peak), not counts for the award-winning tour alone.
const STATS = [
  { value: "15,000+", to: 15000, suffix: "+", label: "Guests guided through the Canadian Rockies", icon: Compass },
  { value: "1,700+", to: 1700, suffix: "+", label: "Reviews across Tripadvisor, Google & GetYourGuide", icon: MessageSquareQuote },
  { value: "5-Star", label: "Overall guest rating", icon: Star },
  { value: "Small Groups", label: "On every shared tour", icon: Users },
];

/** A real guest review of the award-winning tour (from /api/reviews); nothing renders without one. */
export interface AwardQuote {
  authorName: string;
  body: string;
  rating: number;
}

/** Tripadvisor's own 2026 Travelers' Choice list (Top Experiences, Canada): our tour is #6, so guests can verify the award. */
const AWARD_URL = "https://www.tripadvisor.ca/TravelersChoice-ThingsToDo-cTopExperiences-g153339#6";

const TRIPADVISOR_URL =
  "https://www.tripadvisor.ca/Attraction_Review-g154911-d26518659-Reviews-Frost_Peak-Banff_Banff_National_Park_Alberta.html";

export function VerifiedAwardSection({ quote }: { quote?: AwardQuote | null }) {
  return (
    <section
      aria-labelledby="award-heading"
      className="relative overflow-hidden border-b border-obsidian-900/10 bg-alabaster py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-page">
        {/* Outer Museum-Grade Architectural Award Frame (Four Seasons x Aman) */}
        <div className="relative overflow-hidden rounded-none border border-obsidian-900/18 bg-alabaster-50 p-6 sm:p-12 lg:p-16">
          {/* Subtle Inner Double Hairline Border */}
          <div
            className="pointer-events-none absolute inset-3 sm:inset-4 lg:inset-5 rounded-none border border-summit-500/45"
            aria-hidden="true"
          />

          {/* Top Showcase Banner */}
          <div className="relative mb-6 sm:mb-12 flex items-center justify-center text-center">
            <div className="flex items-center gap-2 sm:gap-4 max-w-full">
              <span className="hidden sm:block h-px w-8 sm:w-16 lg:w-24 bg-obsidian-900/20" />
              <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-xs font-medium uppercase tracking-[0.2em] sm:tracking-[0.26em] text-obsidian-700">
                <Sparkles className="h-3 w-3 shrink-0 text-summit-600" />
                <span>TripAdvisor Travellers&rsquo; Choice · Best of the Best 2026 Showcase</span>
                <Sparkles className="h-3 w-3 shrink-0 text-summit-600" />
              </span>
              <span className="hidden sm:block h-px w-8 sm:w-16 lg:w-24 bg-obsidian-900/20" />
            </div>
          </div>

          {/* Main Showcase Grid */}
          <div className="relative grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
            
            {/* Left Column: Headline, Narrative & Proof Points */}
            <div className="lg:col-span-7">
              <div className="mb-4 inline-flex items-center gap-2 rounded-none border border-obsidian-900/15 bg-white px-3.5 py-1 text-[11px] font-medium uppercase tracking-[0.22em] text-obsidian-800" data-reveal>
                <Trophy className="h-3.5 w-3.5 text-summit-600" />
                <span>Global Top 1% Excellence</span>
              </div>

              <h2
                id="award-heading"
                className="text-balance font-serif text-3xl font-light leading-[1.1] tracking-tight text-obsidian-900 sm:text-4xl lg:text-5xl"
                data-reveal
              >
                Ranked the <span className="font-normal italic font-serif">#6 Experience</span> in all of Canada
              </h2>

              <p className="mt-5 text-base sm:text-lg font-light leading-relaxed text-slate-600" data-reveal>
                Our shared Banff tour was officially awarded one of Canada&rsquo;s top 10 experiences in TripAdvisor&rsquo;s
                prestigious <strong className="font-medium text-obsidian-900">Best of the Best Awards</strong>. Chosen directly from
                unfiltered traveller reviews, fewer than 1% of the 8 million listings worldwide earn this top-tier honour.
              </p>

              {/* A real guest's words about this tour, with their name and where they wrote it */}
              {quote && (
                <figure className="mt-6 rounded-none border border-obsidian-900/12 bg-white p-5">
                  <div className="mb-2 flex gap-0.5" aria-label={`${quote.rating} out of 5 stars`} role="img">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${i < Math.round(quote.rating) ? "fill-summit-500 text-summit-500" : "text-slate-300"}`}
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <blockquote className="font-serif text-base italic font-light leading-relaxed text-obsidian-900">
                    &ldquo;{quote.body.length > 280 ? `${quote.body.slice(0, 277).trimEnd()}…` : quote.body}&rdquo;
                  </blockquote>
                  <figcaption className="mt-3 flex flex-wrap items-center gap-x-2 text-sm text-slate-600">
                    <span className="text-obsidian-900">{quote.authorName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <BadgeCheck className="h-4 w-4 text-ocean-600" aria-hidden="true" />
                      Verified Frost Peak booking
                    </span>
                  </figcaption>
                </figure>
              )}

              {/* Action buttons */}
              <div className="mt-8 flex flex-wrap items-center gap-4" data-reveal>
                <Link
                  href="/banff-highlights-tour"
                  className="inline-flex h-12 items-center gap-2 rounded-none bg-obsidian-900 px-7 text-xs font-medium uppercase tracking-[0.16em] text-alabaster transition-colors hover:bg-obsidian-800"
                >
                  Book the award-winning tour
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href={TRIPADVISOR_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 items-center gap-2 rounded-none border border-obsidian-900/25 bg-transparent px-6 text-xs font-medium uppercase tracking-[0.16em] text-obsidian-900 hover:bg-white transition-colors"
                >
                  Read our TripAdvisor reviews
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </div>
            </div>

            {/* Right Column: the official 2026 award badge, large and readable */}
            <div className="flex justify-center lg:col-span-5" data-reveal="scale">
              <a
                href={AWARD_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full max-w-md rounded-none border border-obsidian-900/15 bg-white p-6 transition-colors duration-300 hover:border-obsidian-900/40 sm:p-10"
              >
                <Image
                  src="/media/badges/tripadvisor-best-of-the-best-2026.png"
                  alt="Tripadvisor Travelers' Choice Best of the Best 2026 award for our shared Banff tour"
                  width={1000}
                  height={392}
                  sizes="(max-width: 640px) 90vw, 400px"
                  className="h-auto w-full"
                />
                <p className="mt-4 text-center text-xs uppercase tracking-[0.22em] text-obsidian-900">Best of the Best 2026</p>
                <p className="mt-2 flex items-center justify-center gap-1 text-xs uppercase tracking-[0.14em] text-obsidian-800 underline underline-offset-4">
                  Verify on Tripadvisor
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="sr-only">(opens in a new tab)</span>
                </p>
              </a>
            </div>

          </div>

          {/* 4 Showcase Proof Pillars / Pedestals */}
          <div className="relative mt-12 sm:mt-16 pt-10 sm:pt-12 border-t border-obsidian-900/12">
            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" data-stagger>
              {STATS.map((s) => {
                const StatIcon = s.icon;
                return (
                  <div
                    key={s.label}
                    className="group relative flex flex-col items-center text-center rounded-none bg-white p-6 sm:p-7 border border-obsidian-900/12 transition-colors duration-300 hover:border-obsidian-900/35"
                  >
                    <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-none border border-obsidian-900/12 bg-alabaster text-obsidian-800">
                      <StatIcon className="h-4 w-4" />
                    </div>

                    <dd
                      className="whitespace-nowrap font-serif text-3xl font-light tabular-nums tracking-tight text-obsidian-900 sm:text-4xl"
                      {...(s.to ? { "data-count-to": s.to, "data-count-suffix": s.suffix } : {})}
                    >
                      {s.value}
                    </dd>

                    <dt className="mt-2 text-xs sm:text-sm leading-snug text-slate-600 font-light">
                      {s.label}
                    </dt>
                  </div>
                );
              })}
            </dl>
          </div>

        </div>
      </div>
    </section>
  );
}
