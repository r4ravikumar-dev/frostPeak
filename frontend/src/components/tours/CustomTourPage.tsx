import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, ChevronRight, Clock, MapPin, Sun, Users, X } from "lucide-react";
import { CustomTourRequest } from "@/components/tours/CustomTourRequest";
import { CustomTourBooking } from "@/components/tours/CustomTourBooking";
import type { DepartureAvailability } from "@/lib/api/types";
import { TOUR_LINEUP, type CustomTour } from "@/lib/customTours";
import { albertaToday } from "@/lib/shuttleSchedule";

/**
 * Page for one of Frost Peak's custom group or private tours (lib/customTours.ts). With departures
 * (its catalog tour's), the box books a date; without any yet, it sends a request.
 */
export function CustomTourPage({ tour, departures = [] }: { tour: CustomTour; departures?: DepartureAvailability[] }) {
  const parent = tour.kind === "group" ? { label: "Group tours", href: "/shared-tours" } : { label: "Private tours", href: "/private-tours" };
  const facts = [
    { icon: Clock, label: "Duration", value: tour.duration },
    { icon: MapPin, label: "Departure", value: tour.departure },
    { icon: Users, label: tour.kind === "private" ? "Vehicle" : "Group size", value: tour.capacity },
    { icon: Sun, label: "Season", value: tour.season },
  ];
  const others = TOUR_LINEUP.filter((t) => t.kind === tour.kind && t.title !== tour.title);

  return (
    <div className="bg-[#f7f4ef] text-obsidian-900">
      {/* Hero */}
      <section data-nav-hero className="relative isolate flex min-h-[78vh] items-end overflow-hidden bg-obsidian-950 text-white">
        <Image src={tour.hero.src} alt={tour.hero.alt} fill priority sizes="100vw" quality={85} style={{ objectPosition: tour.hero.position ?? "50% 50%" }} className="-z-10 object-cover" />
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
          <h1 className="mt-3 max-w-4xl text-balance font-serif text-[clamp(2.5rem,6vw,5rem)] font-light leading-[1.02] text-white">{tour.title}</h1>
          <p className="mt-5 max-w-2xl text-lg font-light text-white/85">{tour.tagline}</p>
          <a
            href="#request"
            className="mt-8 inline-flex h-12 items-center justify-center bg-white px-8 text-xs uppercase tracking-[0.22em] text-obsidian-900 transition-colors hover:bg-alabaster"
          >
            {tour.kind === "private" ? "Plan your day" : "Choose a date"}
          </a>
        </div>
      </section>

      {/* Quick facts */}
      <section aria-label="Tour facts" className="border-b border-obsidian-900/10 bg-white">
        <dl className="mx-auto grid max-w-7xl gap-px bg-obsidian-900/10 sm:grid-cols-2 lg:grid-cols-4">
          {facts.map(({ icon: Icon, label, value }) => (
            <div key={label} className="bg-white px-page py-6 sm:px-8">
              <dt className="flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-obsidian-900/60">
                <Icon className="h-4 w-4 text-summit-700" aria-hidden="true" />
                {label}
              </dt>
              <dd className="mt-2 text-base font-light leading-snug text-obsidian-900">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="mx-auto grid max-w-7xl items-start gap-12 px-page py-16 sm:py-20 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-16">
        <div className="min-w-0 space-y-16">
          {/* Overview */}
          <section aria-labelledby="overview">
            <p className="text-[11px] uppercase tracking-[0.3em] text-obsidian-900/60">Overview</p>
            <h2 id="overview" className="mt-3 font-serif text-[clamp(1.75rem,3.5vw,2.5rem)] font-light leading-tight">About this tour</h2>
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

          {/* Itinerary */}
          <section aria-labelledby="itinerary">
            <p className="text-[11px] uppercase tracking-[0.3em] text-obsidian-900/60">{tour.kind === "private" ? "Suggested itinerary" : "Itinerary"}</p>
            <h2 id="itinerary" className="mt-3 font-serif text-[clamp(1.75rem,3.5vw,2.5rem)] font-light leading-tight">Your day</h2>
            <ol className="mt-6 border-l border-obsidian-900/15">
              {tour.steps.map((s) => (
                <li key={s.time} className="relative pb-7 pl-7 last:pb-0">
                  <span className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full border border-obsidian-900 bg-[#f7f4ef]" aria-hidden="true" />
                  <p className="text-[11px] uppercase tracking-[0.22em] text-summit-700">{s.time}</p>
                  <p className="mt-1 text-base leading-relaxed text-obsidian-900/85">{s.text}</p>
                </li>
              ))}
            </ol>
          </section>

          {/* Stops */}
          <section aria-labelledby="stops">
            <p className="text-[11px] uppercase tracking-[0.3em] text-obsidian-900/60">Places you&rsquo;ll see</p>
            <h2 id="stops" className="mt-3 font-serif text-[clamp(1.75rem,3.5vw,2.5rem)] font-light leading-tight">Stops</h2>
            <ul className="mt-6 grid gap-5 sm:grid-cols-2">
              {tour.stops.map((s) => (
                <li key={s.name} className="flex flex-col border border-obsidian-900/10 bg-white">
                  {s.image && (
                    <div className="relative aspect-[3/2] overflow-hidden bg-obsidian-950">
                      <Image src={s.image} alt={s.name} fill sizes="(max-width: 640px) 100vw, 33vw" className="object-cover" />
                    </div>
                  )}
                  <div className="p-5">
                    <p className="flex items-center gap-2 font-serif text-xl font-light">
                      {s.name}
                      {s.summerOnly && (
                        <span className="inline-flex items-center gap-1 border border-obsidian-900/15 px-1.5 py-0.5 font-sans text-[10px] uppercase tracking-[0.16em] text-obsidian-900/60">
                          <Sun className="h-3 w-3" aria-hidden="true" />
                          Summer
                        </span>
                      )}
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-obsidian-900/70">{s.text}</p>
                  </div>
                </li>
              ))}
            </ul>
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
          <h2 id="more-tours" className="mt-3 font-serif text-[clamp(1.75rem,3.5vw,2.5rem)] font-light">You may also like</h2>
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
