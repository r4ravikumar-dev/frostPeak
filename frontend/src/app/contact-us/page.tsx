// Contact, structured like the help pages of the booking sites studied: photo hero, the fastest
// ways to reach us first (call, email, AI concierge, office), then the message form, then
// self-serve shortcuts. "Request this tour" links land here with the tour and party size filled.

import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { Clock, ChevronRight, HelpCircle, MapPin, Mountain, Sparkles, Ticket } from "lucide-react";
import { EMAIL, PHONE } from "@/lib/contact";
import { ContactForm } from "@/components/forms/ContactForm";
import { TWO_DAY_PACKAGE } from "@/lib/sharedTours";
import { customTourBySlug } from "@/lib/customTours";
import { SHUTTLE_DEPARTURES, SHUTTLE_PICKUPS, clock } from "@/lib/shuttleSchedule";
import { getTours } from "@/lib/api/catalog";
import { withSeo } from "@/lib/seo/server";
import { PageSeoExtras } from "@/components/seo/PageSeoExtras";

const baseMetadata: Metadata = {
  title: "Contact Us | Frost Peak Banff & Canmore",
  description: "Call +1 (368) 889-9988, email support@frostpeaktours.com or send us a message. Frost Peak is based in Canmore, Alberta.",
  alternates: { canonical: "/contact-us" },
};

const INFO = [
  { icon: MapPin, title: "Where we are", lines: ["Based in Canmore, Alberta", "In the Bow Valley, next to Banff National Park"] },
  { icon: Mountain, title: "Where we pick up", lines: ["Banff, Canmore and Lake Louise Village", "Calgary airport transfers on request"] },
  { icon: Clock, title: "Hours", lines: ["Phone lines 6 a.m. to 9 p.m. Mountain Time, every day", "Messages answered within one day"] },
];

const ENQUIRY_TYPES = [
  { topic: "private", title: "Private tour", line: "Your own vehicle and guide, up to 14 guests" },
  { topic: "group", title: "Group booking", line: "More than 12 guests, schools, teams, events" },
  { topic: "shuttle", title: "Lake shuttle", line: "Moraine Lake & Lake Louise departures" },
];

/** ?topic= from the menu and home buttons picks the form's tour type. */
const TOPIC_CATEGORY: Record<string, string | undefined> = { private: "private", group: "shared", shuttle: "shuttle" };

const SELF_SERVE = [
  { icon: Ticket, label: "Find my booking", href: "/account/trips" },
  { icon: MapPin, label: "Hotel pickup finder", href: "/pickup-finder" },
  { icon: HelpCircle, label: "FAQ & cancellation", href: "/faq" },
];

export default async function ContactUsPage({ searchParams }: { searchParams: Promise<{ experience?: string; stops?: string; topic?: string; tour?: string; guests?: string; package?: string; shuttle?: string; date?: string; pickup?: string; group?: string }> }) {
  const params = await searchParams;
  const pkg = params.package;
  const isTwoDayShared = pkg === TWO_DAY_PACKAGE.slug;
  const isTwoDayPrivate = pkg === "two-day-rockies-explorer-private";
  const isThreeDay = pkg === "three-day-rockies-discovery";
  const isFourDay = pkg === "four-day-rockies-and-jasper";

  let packageTitle = "";
  let packageSubtitle = "";
  let packageMessage = "";

  if (isTwoDayShared) {
    packageTitle = `Request the ${TWO_DAY_PACKAGE.title}`;
    packageSubtitle = "Tell us your two dates and how many guests. Our team confirms both days and sends one booking with 10% off.";
    packageMessage = TWO_DAY_PACKAGE.requestMessage;
  } else if (isTwoDayPrivate) {
    packageTitle = "Request the Private Two-Day Rockies Explorer";
    packageSubtitle = "Tell us your preferred dates and party size. Our team confirms a private van and driver-guide for each tour, up to 14 guests, at CAD $1,575 per summer tour day (June 1 to October 10, 10% saving included) or $1,240 per winter tour day (October 11 to May 31).";
    packageMessage = "I'd like to book the Private Two-Day Rockies Explorer (Private Banff & Yoho + Columbia Icefield Adventure).\nPreferred Banff & Yoho Discovery date:\nPreferred Columbia Icefield Adventure date:\nGroup size:\nWhere we're staying (Banff or Canmore):\nAirport transfer needed (yes/no):\nAirport arrival date and time:\nAirport departure date and time:";
  } else if (isThreeDay) {
    packageTitle = "Request the Three-Day Rockies Discovery";
    packageSubtitle = "Tell us your preferred dates and group size. Our team will coordinate your 3-day private itinerary, driver-guide, and vehicle.";
    packageMessage = "I'd like to book the Three-Day Rockies Discovery (Private Banff, Yoho & Columbia Icefield Tour).\nPreferred start date:\nGroup size:\nWhere we're staying (Banff, Canmore, or Lake Louise):\nOptional activities of interest (Banff Gondola, Ice Explorer, Skywalk):\nAirport transfer needed (yes/no):\nAirport arrival date and time:\nAirport departure date and time:";
  } else if (isFourDay) {
    packageTitle = "Request the Four-Day Rockies & Jasper";
    packageSubtitle = "Tell us your preferred dates, group size, and final drop-off location. Our team will tailor your 4-day journey across Banff, Yoho, and Jasper.";
    packageMessage = "I'd like to book the Four-Day Rockies & Jasper Private Tour.\nPreferred start date:\nGroup size:\nLuggage count:\nFinal drop-off destination (Banff, Lake Louise, Canmore, or Calgary):\nOptional activities of interest:\nAirport transfer needed (yes/no):\nAirport arrival date and time:\nAirport departure date and time:";
  }

  // "Book This Departure" on /shuttles when that departure isn't bookable online yet.
  const shuttle = SHUTTLE_DEPARTURES.find((d) => String(d.number) === params.shuttle);
  if (!packageTitle && shuttle) {
    const pickup = SHUTTLE_PICKUPS.find((p) => p.id === params.pickup) ?? SHUTTLE_PICKUPS[1];
    const time = shuttle.pickup[pickup.id];
    const date = /^\d{4}-\d{2}-\d{2}$/.test(params.date ?? "") ? params.date : "";
    packageTitle = "Book your lake shuttle";
    packageSubtitle = `Departure ${shuttle.number} · ${shuttle.name}. Tell us how many guests and we'll confirm your seats by email.`;
    packageMessage = `I'd like to book the Moraine Lake & Lake Louise Shuttle.\nDeparture: ${shuttle.number} · ${shuttle.name}\nDate: ${date}\nPickup: ${pickup.label}${time ? ` (${clock(time)})` : ""}\nNumber of guests:`;
  }

  // More than 12 guests from the search (owner's doc, 2026-11-05: "12+ redirect to our contact us page").
  if (!packageTitle && params.group === "1") {
    const date = /^\d{4}-\d{2}-\d{2}$/.test(params.date ?? "") ? params.date : "";
    packageTitle = "Plan a group trip";
    packageSubtitle = "Travelling with more than 12 guests? Tell us your dates and group size, and our team will plan the right tours and vehicles for your group.";
    packageMessage = `We're a group of more than 12 guests.\nPreferred date${date ? `: ${date}` : ":"}\nNumber of guests:\nTours or shuttles we're interested in:\nWhere we're staying:`;
  }

  // "Request" on a custom group/private tour page (lib/customTours.ts).
  const custom = customTourBySlug(params.experience ?? "");
  if (!packageTitle && custom) {
    const date = /^\d{4}-\d{2}-\d{2}$/.test(params.date ?? "") ? params.date : "";
    const stops = (params.stops ?? "").split("|").map((x) => x.trim()).filter((x) => custom.stops.some((st) => st.name === x));
    packageTitle = `Request ${custom.title}`;
    packageSubtitle =
      custom.kind === "private"
        ? "Tell us your date, group and the stops you'd like. We'll confirm your private vehicle, guide and price by email."
        : "Tell us your date and how many guests. We'll confirm your seats by email, usually within a day.";
    packageMessage = [
      `I'd like to book ${custom.label}: ${custom.title}.`,
      `Preferred date: ${date}`,
      `Number of guests: ${params.guests ?? ""}`,
      ...(custom.kind === "private" ? [`Stops we'd like: ${stops.join(", ")}`] : []),
      "Where we're staying:",
    ].join("\n");
  }

  let tours: { slug: string; title: string }[] = [];
  try {
    const rawTours = await getTours();
    tours = rawTours.map((t) => ({ slug: t.slug, title: t.title }));
  } catch {
    tours = [];
  }
  const requested = tours.find((t) => t.slug === params.tour);
  // Tour and package requests get a full calendar; multi-day packages highlight every day of the trip.
  const requestDays = isTwoDayShared || isTwoDayPrivate ? 2 : isThreeDay ? 3 : isFourDay ? 4 : params.tour ? 1 : undefined;
  const guests = Number(params.guests);

  return (
    <>
      <PageSeoExtras path="/contact-us" />
    <div className="bg-[#f7f4ef] text-obsidian-900">
      {/* Hero: words and the two direct lines on the left, a tall photo on the right */}
      <section className="mx-auto grid max-w-7xl items-stretch gap-10 px-page pb-16 pt-[calc(var(--vc-header-h,80px)+3rem)] sm:pb-20 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-16">
        <div className="flex flex-col justify-center">
          <nav aria-label="Breadcrumb">
            <ol className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.24em] text-obsidian-900/55">
              <li>
                <Link href="/" className="hover:text-obsidian-900 hover:underline">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="h-3 w-3" />
              </li>
              <li aria-current="page" className="text-obsidian-900">
                Contact
              </li>
            </ol>
          </nav>
          <h1 className="mt-8 text-balance font-serif text-[clamp(2.75rem,6vw,5rem)] font-light leading-[1.02] text-obsidian-900">
            {packageTitle || (requested ? "Request this tour" : "Talk to a local")}
          </h1>
          <p className="mt-6 max-w-xl text-lg font-light leading-relaxed text-obsidian-900/70">
            {packageSubtitle || (requested
              ? `Tell us your dates for ${requested.title} and we'll reply with availability and a price.`
              : "Questions about Moraine Lake access, pickups or a private day in the mountains? Our Canmore team answers every message, usually within a day.")}
          </p>

          <dl className="mt-10 divide-y divide-obsidian-900/10 border-y border-obsidian-900/10">
            <div className="py-5">
              <dt className="text-[11px] uppercase tracking-[0.24em] text-obsidian-900/55">Call us</dt>
              <dd className="mt-1.5">
                <a href={PHONE.href} className="font-serif text-3xl font-light text-obsidian-900 hover:underline sm:text-4xl">
                  {PHONE.label}
                </a>
              </dd>
            </div>
            <div className="py-5">
              <dt className="text-[11px] uppercase tracking-[0.24em] text-obsidian-900/55">Email us</dt>
              <dd className="mt-1.5">
                <a href={`mailto:${EMAIL}`} className="break-all font-serif text-2xl font-light text-obsidian-900 hover:underline sm:text-3xl">
                  {EMAIL}
                </a>
              </dd>
            </div>
          </dl>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href="#enquiry"
              className="inline-flex h-12 items-center justify-center bg-obsidian-900 px-8 text-xs uppercase tracking-[0.22em] text-white transition-colors hover:bg-obsidian-800"
            >
              Send an enquiry
            </a>
            <Link
              href="/concierge"
              className="inline-flex h-12 items-center justify-center gap-2 border border-obsidian-900/25 px-8 text-xs uppercase tracking-[0.22em] text-obsidian-900 transition-colors hover:border-obsidian-900"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Ask the AI concierge
            </Link>
          </div>
        </div>
        <div className="relative min-h-[22rem] overflow-hidden bg-obsidian-950 lg:min-h-[36rem]">
          <Image
            src="/media/photos/bow-lake-reflection.webp"
            alt="Bow Lake reflection on the Icefields Parkway"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 48vw"
            className="object-cover"
          />
        </div>
      </section>

      {/* Location, hours, help */}
      <section aria-label="Where we are and when we're open" className="border-y border-obsidian-900/10 bg-white">
        <div className="mx-auto grid max-w-7xl gap-px bg-obsidian-900/10 sm:grid-cols-3">
          {INFO.map(({ icon: Icon, title, lines }) => (
            <div key={title} className="bg-white px-page py-10 sm:px-10 sm:py-12">
              <Icon className="h-5 w-5 text-summit-700" aria-hidden="true" />
              <h2 className="mt-5 text-[11px] uppercase tracking-[0.24em] text-obsidian-900/60">{title}</h2>
              <ul className="mt-3 space-y-1.5 text-base font-light leading-relaxed text-obsidian-900/85">
                {lines.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Enquiry: private tours and groups first, then the form */}
      <section id="enquiry" aria-labelledby="form-heading" className="scroll-mt-24">
        <div className="mx-auto grid max-w-7xl items-start gap-10 px-page py-16 sm:py-24 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <div className="lg:sticky lg:top-[calc(var(--vc-header-h,80px)+2rem)]">
            <p className="text-[11px] uppercase tracking-[0.3em] text-obsidian-900/60">Enquiries</p>
            <h2 id="form-heading" className="mt-4 font-serif text-[clamp(2rem,4vw,3rem)] font-light leading-[1.08] text-obsidian-900">
              Private tours &amp; group bookings
            </h2>
            <p className="mt-5 text-base font-light leading-relaxed text-obsidian-900/70">
              Planning a private day, a family trip or travelling with more than 12 guests? Tell us a little and we&rsquo;ll
              come back with a plan and a price.
            </p>
            <ul className="mt-8 divide-y divide-obsidian-900/10 border-y border-obsidian-900/10">
              {ENQUIRY_TYPES.map(({ title, line, topic }) => (
                <li key={topic}>
                  <Link
                    href={`/contact-us?topic=${topic}#enquiry`}
                    scroll={false}
                    aria-current={params.topic === topic ? "true" : undefined}
                    className={`group flex items-center justify-between gap-4 py-4 ${params.topic === topic ? "text-obsidian-900" : "text-obsidian-900/75 hover:text-obsidian-900"}`}
                  >
                    <span>
                      <span className="block text-lg font-light">{title}</span>
                      <span className="mt-0.5 block text-sm text-obsidian-900/55">{line}</span>
                    </span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-obsidian-900/35 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-sm text-obsidian-900/60">
              Please include your dates, number of guests and where you&rsquo;re staying.
            </p>
          </div>

          <div className="border border-obsidian-900/10 bg-white p-6 sm:p-10">
            <ContactForm
              key={params.topic ?? "default"}
              tours={tours}
              defaultTour={requested?.slug ?? params.tour}
              defaultGuests={Number.isFinite(guests) && guests > 0 ? guests : undefined}
              defaultMessage={packageMessage || undefined}
              requestDays={requestDays}
              defaultCategory={
                isTwoDayPrivate || isThreeDay || isFourDay
                  ? "private"
                  : shuttle && !pkg
                  ? "shuttle"
                  : custom
                  ? custom.kind === "private" ? "private" : "shared"
                  : TOPIC_CATEGORY[params.topic ?? ""]
              }
            />
          </div>
        </div>
      </section>

      {/* Self-serve */}
      <section aria-labelledby="selfserve-heading" className="border-t border-obsidian-900/10 bg-white">
        <div className="mx-auto max-w-7xl px-page py-14 sm:py-16">
          <h2 id="selfserve-heading" className="text-[11px] uppercase tracking-[0.3em] text-obsidian-900/60">
            You might find the answer here
          </h2>
          <ul className="mt-6 grid gap-px bg-obsidian-900/10 sm:grid-cols-3">
            {SELF_SERVE.map(({ icon: Icon, label, href }) => (
              <li key={href} className="bg-white">
                <Link
                  href={href}
                  rel={href.startsWith("/account") ? "nofollow" : undefined}
                  className="group flex items-center justify-between px-1 py-5 sm:px-6"
                >
                  <span className="flex items-center gap-3 text-base text-obsidian-900">
                    <Icon className="h-5 w-5 text-summit-700" aria-hidden="true" />
                    {label}
                  </span>
                  <ChevronRight className="h-5 w-5 text-obsidian-900/40 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
    </>
  );
}

export function generateMetadata(): Promise<Metadata> {
  return withSeo("/contact-us", baseMetadata);
}
