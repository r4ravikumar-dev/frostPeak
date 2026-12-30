import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, Clock, Users } from "lucide-react";
import { CUSTOM_TOURS, customTourPath, priceLine, type CustomTourKind } from "@/lib/customTours";
import { HomeEnquiryBand } from "@/components/home/HomeEnquiryBand";
import { MediaFill } from "@/components/media/MediaFill";
import { coverFor, type SiteMediaItem } from "@/lib/siteMedia";

// Frost Peak's Group tours (/shared-tours) and Private tours (/private-tours) pages (2026-12-30):
// a split intro, the three tours of that kind as numbered rows, how the day works, and a pointer to
// the other way to travel. Tours and prices come from lib/customTours.ts.

const COPY: Record<CustomTourKind, { eyebrow: string; title: string; intro: string; image: string; imageAlt: string; facts: string[]; steps: [string, string][]; other: { label: string; href: string; text: string } }> = {
  group: {
    eyebrow: "Group tours",
    title: "Share the road, keep the space",
    intro: "Three full days in Banff, Yoho and along the Icefields Parkway, each with a local guide, a comfortable vehicle and a group small enough that everyone gets the window seat view.",
    image: "/media/photos/lake-louise-shoreline.webp",
    imageAlt: "The shore of Lake Louise",
    facts: ["Hotel pickup in Banff and Canmore", "Park admission included", "Book a date online"],
    steps: [
      ["Pick a date", "Choose your tour and date on the calendar and pay securely online."],
      ["Hear from us", "We contact you before the day with your pickup time and your guide's name."],
      ["Hotel pickup", "Meet your guide at your Banff or Canmore pickup point in the morning."],
      ["The day is yours", "Walk, look, take photographs. We handle the driving, parking and timing."],
    ],
    other: { label: "Private tours", href: "/private-tours", text: "Prefer a vehicle and guide for just your group?" },
  },
  private: {
    eyebrow: "Private tours",
    title: "Your vehicle, your guide, your day",
    intro: "The same three great days, with only your group onboard. Your driver-guide collects you at your door and shapes the route around what you want to see.",
    image: "/media/photos/cadillac-escalade-mountains.webp",
    imageAlt: "Frost Peak's luxury SUV in the mountains",
    facts: ["Luxury SUV up to 6 or executive van up to 13", "Doorstep pickup", "One price per vehicle"],
    steps: [
      ["Choose a date", "Pick a free date on the calendar; the price is for the whole vehicle."],
      ["Tell us your wishes", "Longer at one lake, a gondola, a canoe: add it to your booking or tell your guide."],
      ["Doorstep pickup", "Your guide confirms the time the evening before and meets you at your door."],
      ["At your pace", "Keep, swap or skip stops on the day within your booked time."],
    ],
    other: { label: "Group tours", href: "/shared-tours", text: "Travelling light? Join a small group instead." },
  },
};

/** `media`: Admin → Photos & videos items; the page's cover and each tour page's cover replace the photos here. */
export function TourCollectionLanding({ kind, media = [] }: { kind: CustomTourKind; media?: SiteMediaItem[] }) {
  const pageCover = coverFor(media, kind === "group" ? "shared-tours" : "private-tours");
  const c = COPY[kind];
  const tours = CUSTOM_TOURS.filter((t) => t.kind === kind);

  return (
    <div className="bg-[#f7f4ef] text-obsidian-900">
      {/* Intro: text beside a tall photo */}
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-page pb-16 pt-10 sm:pt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:gap-16 lg:pb-24">
        <div>
          <nav aria-label="Breadcrumb" className="text-[11px] uppercase tracking-[0.24em] text-obsidian-900/55">
            <Link href="/" className="hover:text-obsidian-900">Home</Link> <span aria-hidden="true">/</span> <span aria-current="page">{c.eyebrow}</span>
          </nav>
          <h1 className="gs-h1 mt-8 max-w-xl text-balance">{c.title}</h1>
          <p className="gs-body mt-6 max-w-xl text-obsidian-900/75">{c.intro}</p>
          <ul className="mt-8 flex flex-wrap gap-2">
            {c.facts.map((f) => (
              <li key={f} className="border border-obsidian-900/15 bg-white px-3.5 py-2 text-xs uppercase tracking-[0.14em] text-obsidian-900/75">{f}</li>
            ))}
          </ul>
          <a href="#tours" className="mt-10 inline-flex h-12 items-center gap-2 bg-obsidian-900 px-8 gs-btn text-white transition-colors hover:bg-obsidian-800">
            See the three tours
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
        <div className="relative aspect-[4/5] overflow-hidden bg-obsidian-950 sm:aspect-[5/4] lg:aspect-[4/5]">
          {pageCover ? <MediaFill item={pageCover} priority sizes="(max-width: 1024px) 100vw, 45vw" /> : <Image src={c.image} alt={c.imageAlt} fill priority sizes="(max-width: 1024px) 100vw, 45vw" className="object-cover" />}
        </div>
      </section>

      {/* The tours, numbered */}
      <section id="tours" aria-label={`${c.eyebrow} list`} className="scroll-mt-24 border-t border-obsidian-900/10 bg-white">
        <ol className="mx-auto max-w-7xl divide-y divide-obsidian-900/10 px-page">
          {tours.map((t, i) => (
            <li key={t.slug} className="grid items-center gap-8 py-12 sm:py-16 md:grid-cols-2 md:gap-12">
              <Link href={customTourPath(t)} className={`group relative block aspect-[3/2] overflow-hidden bg-obsidian-950 ${i % 2 ? "md:order-2" : ""}`}>
                {(() => {
                  const own = coverFor(media, customTourPath(t).slice(1));
                  return own ? (
                    <MediaFill item={own} sizes="(max-width: 768px) 100vw, 50vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                  ) : (
                    <Image src={t.hero.src} alt={t.hero.alt} fill sizes="(max-width: 768px) 100vw, 50vw" style={{ objectPosition: t.hero.position ?? "50% 50%" }} className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                  );
                })()}
              </Link>
              <div>
                <p className="font-serif text-5xl font-extralight text-summit-700/80">{String(i + 1).padStart(2, "0")}</p>
                <p className="mt-4 text-[11px] uppercase tracking-[0.26em] text-obsidian-900/55">{t.label}</p>
                <h2 className="gs-h2 mt-2">
                  <Link href={customTourPath(t)} className="hover:text-obsidian-700">{t.title}</Link>
                </h2>
                <p className="gs-body mt-4 text-obsidian-900/75">{t.tagline}</p>
                <dl className="mt-6 grid gap-3 text-sm text-obsidian-900/80 sm:grid-cols-3">
                  <div className="flex items-start gap-2"><Clock className="mt-0.5 h-4 w-4 shrink-0 text-summit-700" aria-hidden="true" /><div><dt className="sr-only">Duration</dt><dd>{t.duration}</dd></div></div>
                  <div className="flex items-start gap-2"><CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-summit-700" aria-hidden="true" /><div><dt className="sr-only">Season</dt><dd>{t.season.split(" · ")[0]}</dd></div></div>
                  <div className="flex items-start gap-2"><Users className="mt-0.5 h-4 w-4 shrink-0 text-summit-700" aria-hidden="true" /><div><dt className="sr-only">Group</dt><dd>{kind === "private" ? "Up to 13 guests" : "Small group"}</dd></div></div>
                </dl>
                <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
                  <p className="font-serif text-2xl font-light">{priceLine(t)}</p>
                  <Link href={customTourPath(t)} className="inline-flex h-11 items-center gap-2 border border-obsidian-900 px-6 gs-btn text-obsidian-900 transition-colors hover:bg-obsidian-900 hover:text-white">
                    View tour &amp; dates
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* How the day works */}
      <section aria-labelledby="how-it-works" className="bg-[#efe9e0]">
        <div className="mx-auto max-w-7xl px-page py-16 sm:py-20">
          <p className="text-[11px] uppercase tracking-[0.3em] text-obsidian-900/60">How it works</p>
          <h2 id="how-it-works" className="gs-h2 mt-3">From booking to the mountains</h2>
          <ol className="mt-10 grid gap-px bg-obsidian-900/10 sm:grid-cols-2 lg:grid-cols-4">
            {c.steps.map(([title, text], i) => (
              <li key={title} className="bg-[#f7f4ef] p-7">
                <p className="text-[11px] uppercase tracking-[0.24em] text-summit-700">Step {i + 1}</p>
                <p className="mt-3 font-serif text-xl font-light">{title}</p>
                <p className="mt-2 text-sm leading-relaxed text-obsidian-900/70">{text}</p>
              </li>
            ))}
          </ol>
          <p className="mt-10 text-base text-obsidian-900/75">
            {c.other.text}{" "}
            <Link href={c.other.href} className="inline-flex items-center gap-1 border-b border-obsidian-900 pb-0.5 text-obsidian-900 hover:border-summit-700 hover:text-summit-700">
              {c.other.label}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </p>
        </div>
      </section>

      <HomeEnquiryBand />
    </div>
  );
}
