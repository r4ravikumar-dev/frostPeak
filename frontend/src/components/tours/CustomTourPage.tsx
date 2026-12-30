import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, ChevronRight, Clock, MapPin, Sun, Tag, Users, X } from "lucide-react";
import { CustomTourRequest } from "@/components/tours/CustomTourRequest";
import { CustomTourBooking } from "@/components/tours/CustomTourBooking";
import type { DepartureAvailability } from "@/lib/api/types";
import { TOUR_LINEUP, priceLine, type CustomTour } from "@/lib/customTours";
import { SeasonItinerary } from "@/components/tours/SeasonItinerary";
import { albertaToday } from "@/lib/shuttleSchedule";
import { MediaFill } from "@/components/media/MediaFill";
import type { SiteMediaItem } from "@/lib/siteMedia";

/**
 * Page for one of Frost Peak's custom group or private tours (lib/customTours.ts). With departures
 * (its catalog tour's), the box books a date; without any yet, it sends a request.
 */
export function CustomTourPage({
  tour,
  departures = [],
  cover = null,
  extraGallery = [],
}: {
  tour: CustomTour;
  departures?: DepartureAvailability[];
  /** Admin → Photos & videos: replaces the hero photo when set. */
  cover?: SiteMediaItem | null;
  /** Admin → Photos & videos: shown first in the photo strip. */
  extraGallery?: SiteMediaItem[];
}) {
  const parent = tour.kind === "group" ? { label: "Group tours", href: "/shared-tours" } : { label: "Private tours", href: "/private-tours" };
  const facts = [
    { icon: Clock, label: "Duration", value: tour.duration },
    { icon: MapPin, label: "Departure", value: tour.departure },
    { icon: Users, label: tour.kind === "private" ? "Vehicle" : "Group size", value: tour.capacity },
    { icon: Sun, label: "Season", value: tour.season },
    { icon: Tag, label: "Price", value: priceLine(tour) },
  ];
  const others = TOUR_LINEUP.filter((t) => t.kind === tour.kind && t.title !== tour.title);

  return (
    <div className="bg-[#f7f4ef] text-obsidian-900">
      {/* Hero */}
      <section data-nav-hero className="relative isolate flex min-h-[78vh] items-end overflow-hidden bg-obsidian-950 text-white">
        {cover ? (
          <div className="absolute inset-0 -z-10">
            <MediaFill item={cover} priority />
          </div>
        ) : (
          <Image src={tour.hero.src} alt={tour.hero.alt} fill priority sizes="100vw" quality={85} style={{ objectPosition: tour.hero.position ?? "50% 50%" }} className="-z-10 object-cover" />
        )}
        <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-t from-obsidian-950/80 via-obsidian-950/20 to-obsidian-950/40" />
        <div className="mx-auto w-full max-w-7xl px-page pb-14 pt-[calc(var(--vc-nav-open-h,100px)+2rem)] sm:pb-20">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1.5 text-[11px] uppercase tracking-[0.24em] text-white/75">
              <li><Link href="/" className="hover:text-white">Home</Link></li>
              <li aria-hidden="true"><ChevronRight className="h-3 w-3" /></li>
              <li><Link href={parent.href} className="hover:text-white">{parent.label}</Link></li>
              <li aria-hidden="true"><ChevronRight className="h-3 w-3" /></li>
              <li aria-current="page" className="text-white">{tour.label}</li>
            </ol>
          </nav>
          <p className="mt-8 text-[11px] uppercase tracking-[0.3em] text-white/80">{tour.label}</p>
          <h1 className="gs-h1 mt-3 max-w-4xl text-balance text-white">{tour.title}</h1>
          <p className="mt-5 max-w-2xl text-lg font-light text-white/85">{tour.tagline}</p>
          <a
            href="#request"
            className="mt-8 inline-flex h-12 items-center justify-center bg-white px-8 gs-btn text-obsidian-900 transition-colors hover:bg-alabaster"
          >
            {tour.kind === "private" ? "Plan your day" : "Choose a date"}
          </a>
        </div>
      </section>

      {/* Quick facts */}
      <section aria-label="Tour facts" className="border-b border-obsidian-900/10 bg-white">
        <dl className="mx-auto grid max-w-7xl gap-px bg-obsidian-900/10 sm:grid-cols-2 lg:grid-cols-5">
          {facts.map(({ icon: Icon, label, value }, i) => (
            <div key={label} className={`bg-white px-page py-6 sm:px-8 ${i === facts.length - 1 ? "sm:col-span-2 lg:col-span-1" : ""}`}>
              <dt className="flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-obsidian-900/60">
                <Icon className="h-4 w-4 text-summit-700" aria-hidden="true" />
                {label}
              </dt>
              <dd className="mt-2 text-base font-light leading-snug text-obsidian-900">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Highlights */}
      <section aria-labelledby="highlights" className="border-b border-obsidian-900/10 bg-[#efe9e0]">
        <div className="mx-auto max-w-7xl px-page py-10 sm:py-12">
          <h2 id="highlights" className="text-[11px] uppercase tracking-[0.3em] text-obsidian-900/60">Highlights</h2>
          <ul className="mt-5 grid gap-x-10 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
            {tour.highlights.map((h) => (
              <li key={h} className="flex gap-3 text-base font-light leading-snug text-obsidian-900">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-summit-700" aria-hidden="true" />
                {h}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl items-start gap-12 px-page py-16 sm:py-20 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-16">
        <div className="min-w-0 space-y-16">
          {/* Overview */}
          <section aria-labelledby="overview">
            <p className="text-[11px] uppercase tracking-[0.3em] text-obsidian-900/60">Overview</p>
            <h2 id="overview" className="gs-h2 mt-3">About this tour</h2>
            <div className="mt-5 space-y-4 text-lg font-light leading-relaxed text-obsidian-900/80">
              {tour.description.map((p) => (
                <p key={p.slice(0, 24)}>{p}</p>
              ))}
            </div>
            {tour.kind === "private" && (
              <div className="mt-8 grid gap-px bg-obsidian-900/10 sm:grid-cols-3">
                {[
                  ["Private vehicle", "Luxury SUV for up to 6 or executive van for up to 13, only your group onboard."],
                  ["Dedicated guide", "A local driver-guide for the whole day, who knows when each place is at its best."],
                  ["Your itinerary", "Keep, swap or skip stops. Tell us when you book, or change them on the day."],
                ].map(([t, d]) => (
                  <div key={t} className="bg-white p-6">
                    <p className="font-serif text-xl font-light">{t}</p>
                    <p className="mt-2 text-sm leading-relaxed text-obsidian-900/70">{d}</p>
                  </div>
                ))}
              </div>
            )}
          </section>

          <SeasonItinerary tour={tour} />

          {tour.notes?.map((n) => (
            <section key={n.heading} aria-label={n.heading} className="border border-obsidian-900/10 bg-white p-6 sm:p-8">
              <h2 className="text-[11px] uppercase tracking-[0.3em] text-obsidian-900/60">{n.heading}</h2>
              <div className="mt-3 space-y-3 text-base leading-relaxed text-obsidian-900/80">
                {n.body.map((p) => (
                  <p key={p.slice(0, 24)}>{p}</p>
                ))}
              </div>
            </section>
          ))}

          {/* Prices by season */}
          <section aria-labelledby="prices">
            <p className="text-[11px] uppercase tracking-[0.3em] text-obsidian-900/60">Prices</p>
            <h2 id="prices" className="gs-h2 mt-3">{tour.kind === "private" ? "Price per vehicle" : "Price per guest"}</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {tour.priceTable.map((t) => (
                <div key={t.season} className="border border-obsidian-900/10 bg-white p-6">
                  <p className="text-[11px] uppercase leading-relaxed tracking-[0.2em] text-summit-700">{t.season}</p>
                  <dl className="mt-3 divide-y divide-obsidian-900/10">
                    {t.rows.map(([k, v]) => (
                      <div key={k} className="flex items-baseline justify-between gap-4 py-2.5">
                        <dt className="text-sm text-obsidian-900/75">{k}</dt>
                        <dd className="font-serif text-lg font-light text-obsidian-900">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
            <p className="mt-3 text-sm text-obsidian-900/60">Taxes and mandatory fees included. The calendar shows the exact price for each date.</p>
          </section>

          {/* Included / excluded */}
          <section aria-labelledby="included" className="grid gap-10 sm:grid-cols-2">
            <div>
              <h2 id="included" className="text-[11px] uppercase tracking-[0.3em] text-obsidian-900/60">What&rsquo;s included</h2>
              <ul className="mt-4 space-y-2.5">
                {tour.inclusions.map((x) => (
                  <li key={x} className="flex gap-3 text-base leading-snug text-obsidian-900/85">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                    {x}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-[11px] uppercase tracking-[0.3em] text-obsidian-900/60">Not included</h2>
              <ul className="mt-4 space-y-2.5">
                {tour.exclusions.map((x) => (
                  <li key={x} className="flex gap-3 text-base leading-snug text-obsidian-900/85">
                    <X className="mt-0.5 h-4 w-4 shrink-0 text-obsidian-900/40" aria-hidden="true" />
                    {x}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Good to know */}
          <section aria-labelledby="good-to-know">
            <h2 id="good-to-know" className="text-[11px] uppercase tracking-[0.3em] text-obsidian-900/60">Good to know</h2>
            <ul className="mt-4 divide-y divide-obsidian-900/10 border-y border-obsidian-900/10">
              {tour.goodToKnow.map((x) => (
                <li key={x} className="py-3 text-base leading-relaxed text-obsidian-900/80">{x}</li>
              ))}
            </ul>
          </section>
        </div>

        {/* Booking box (date calendar), or the request form until the tour has departures */}
        <aside id="request" className="scroll-mt-28 lg:sticky lg:top-[calc(var(--vc-header-h,80px)+1.5rem)]">
          {departures.length > 0 ? <CustomTourBooking tour={tour} departures={departures} /> : <CustomTourRequest tour={tour} today={albertaToday()} />}
        </aside>
      </div>

      {/* Gallery */}
      <section aria-label="Photos" className="grid gap-1 sm:grid-cols-3">
        {extraGallery.map((g) => (
          <div key={g.id} className="relative aspect-[3/2] overflow-hidden bg-obsidian-950">
            <MediaFill item={g} sizes="(max-width: 640px) 100vw, 33vw" />
          </div>
        ))}
        {tour.gallery.map((g) => (
          <div key={g.src} className="relative aspect-[3/2] overflow-hidden bg-obsidian-950">
            <Image src={g.src} alt={g.alt} fill sizes="(max-width: 640px) 100vw, 33vw" className="object-cover" />
          </div>
        ))}
      </section>

      {/* Other tours */}
      <section aria-labelledby="more-tours" className="bg-white">
        <div className="mx-auto max-w-7xl px-page py-16 sm:py-20">
          <p className="text-[11px] uppercase tracking-[0.3em] text-obsidian-900/60">More {tour.kind === "private" ? "private" : "group"} tours</p>
          <h2 id="more-tours" className="gs-h2 mt-3">You may also like</h2>
          <ul className="mt-8 grid gap-6 sm:grid-cols-2">
            {others.map((o) => (
              <li key={o.href}>
                <Link href={o.href} className="group block">
                  <div className="relative aspect-[3/2] overflow-hidden bg-obsidian-950">
                    <Image src={o.image} alt={o.title} fill sizes="(max-width: 640px) 100vw, 50vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                  </div>
                  <p className="mt-4 text-[11px] uppercase tracking-[0.24em] text-obsidian-900/60">{o.label}</p>
                  <p className="mt-1 flex items-center gap-2 font-serif text-2xl font-light text-obsidian-900">
                    {o.title}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </p>
                  <p className="mt-1 text-sm text-obsidian-900/65">{o.line}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
