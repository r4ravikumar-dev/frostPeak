// The experiences Frost Peak offers, as cards, in one place for the home "Experiences Travellers
// Love" rail and the search page (owner's doc, 2026-11-05: search must show only the products we
// offer, e.g. exactly the three shared tours, based on availability).
//
// Small-Group Tours = the owner's Group Tours 1-3, Private Tours = Private Tours 1-3 (lib/customTours.ts
// TOUR_LINEUP, owner 2026-12-29), Lake Shuttles = the seven departures from the shuttle timetable.
// Prices are live, from each product's departures.

import { CalendarDays, Clock, type LucideIcon } from "lucide-react";
import { departureFits, fromPrice, nextDepartureFor } from "@/lib/tours";
import { LATE_SEASON_DEPARTURES, SHUTTLE_DEPARTURES, clock, clockRange } from "@/lib/shuttleSchedule";
import type { DepartureAvailability, TourWithAvailability } from "@/lib/api/types";
import { TOUR_LINEUP } from "@/lib/customTours";

export type ExperienceCategory = "SHARED" | "PRIVATE" | "SHUTTLE" | "MULTIDAY" | "TICKET";

/** Shuttle products the timetable's departures are sold under (seed-departures.ts). */
export const SUNRISE_SHUTTLE = "sunrise-shuttle-to-moraine-lake-and-lake-louise";
export const DAY_SHUTTLE = "full-day-at-lake-louise-and-moraine-lake";
// Card photos (owner 2026-11-06): one photo per card, each showing that experience's own places.
// The owner's Drive folder supplied the Columbia Icefield and Maligne Lake photos (optimised
// *-card.webp copies); it has no Moraine Lake, Lake Louise or Yoho photos, so those cards use the
// site's own library.
const SHUTTLE_PHOTOS = [
  "/media/photos/lake-louise-sunrise.webp",
  "/media/photos/moraine-lake-reflection-morning.webp",
  "/media/photos/moraine-lake-rockpile-view.webp",
  "/media/photos/lake-louise-red-canoes.webp",
  "/media/photos/moraine-lake-perfect-reflection.webp",
  "/media/photos/moraine-lake-canoes.webp",
  "/media/photos/lake-louise-shoreline.webp",
];

/** Search and the home rail: party size up to this; more goes to the contact page (doc, 2026-11-05). */
export const MAX_SEARCH_GUESTS = 12;
/** Where a group larger than MAX_SEARCH_GUESTS is sent. */
export const groupEnquiryHref = (date?: string) => `/contact-us?${new URLSearchParams({ group: "1", ...(date ? { date } : {}) }).toString()}`;

/** 1 to 12 guests, then "12+ guests", which opens the group enquiry on the contact page. */
export function guestOptions() {
  return [
    ...Array.from({ length: MAX_SEARCH_GUESTS }, (_, i) => ({ value: String(i + 1), label: `${i + 1} ${i === 0 ? "guest" : "guests"}` })),
    { value: String(MAX_SEARCH_GUESTS + 1), label: `${MAX_SEARCH_GUESTS}+ guests` },
  ];
}

export interface LinkCard {
  key: string;
  href: string;
  external?: boolean;
  image: string;
  badge: string;
  eyebrow: string;
  title: string;
  facts: { icon: LucideIcon; text: string }[];
  note?: string;
  /** Short cancellation label, shown like TourCard's (e.g. "Free cancellation 24h"). */
  cancellation?: string;
  /** When it runs, shown like TourCard's availability (e.g. "Summer only: June 1–October 10"). */
  season?: string;
  price: number;
  /** Struck-through price when it is a real one (both tours booked separately); else the fixed markup. */
  original?: number;
  /** "per guest", "per vehicle"... (the price itself reads "CAD $189") */
  unit: string;
  /** Shown instead of a price when there is none. */
  noPrice: string;
}

interface CardBase {
  category: ExperienceCategory;
  /** Lower-case text the search keyword is matched against. */
  text: string;
  /** Whether it runs for this party (and on this date, when one is given). */
  fits: (seats: number, date: string) => boolean;
}

export type ExperienceCard = CardBase &
  ({ kind: "tour"; key: string; tour: TourWithAvailability; title?: string; image?: string } | ({ kind: "link" } & LinkCard));

const DAY_MS = 86_400_000;

export type ExperienceTabs = Record<"ALL" | ExperienceCategory, ExperienceCard[]>;


const tourText = (t: TourWithAvailability) => `${t.title} ${t.summary} ${t.destination?.name ?? ""} ${(t.highlights ?? []).join(" ")}`;
const linkText = (c: LinkCard) => `${c.title} ${c.eyebrow} ${c.badge} ${c.facts.map((f) => f.text).join(" ")} ${c.note ?? ""}`;

/** A tour fits when, on the date (or on any date), it has a departure with room for the party. */
function tourFits(tour: TourWithAvailability | undefined, seats: number, date: string) {
  if (!tour) return false;
  if (!date && tour.departures.length === 0) return true; // dates on request
  return Boolean(nextDepartureFor(tour, seats, date || undefined));
}

/** The offered experiences by category, built from the live catalog. */
export function buildExperienceTabs(tours: TourWithAvailability[]): ExperienceTabs {
  const bySlug = (slug?: string) => (slug ? tours.find((t) => t.slug === slug) : undefined);
  const price = (slug: string) => {
    const tour = bySlug(slug);
    return tour ? fromPrice(tour) : 0;
  };
  const tourCard = (category: ExperienceCategory, slug: string | undefined, title?: string, image?: string): ExperienceCard[] => {
    const tour = bySlug(slug);
    if (!tour) return [];
    // Shared and private tours carry their type in front ("SHARED - …", lib/tourNames.ts, applied
    // to the catalog title by withDocContent); shuttles and tickets keep their own name.
    const raw = title ?? tour.title;
    const formattedTitle =
      category === "SHUTTLE" || category === "TICKET"
        ? raw.includes("–") ? raw : `${raw.toUpperCase()} – ${category === "SHUTTLE" ? "SHUTTLE" : "TOUR"}`
        : raw.toUpperCase();
    return [{ kind: "tour", key: tour.slug, tour, title: formattedTitle, image, category, text: `${formattedTitle} ${tourText(tour)}`.toLowerCase(), fits: (s, d) => tourFits(tour, s, d) }];
  };
  const linkCard = (category: ExperienceCategory, card: LinkCard, fits: CardBase["fits"]): ExperienceCard => ({
    kind: "link",
    ...card,
    category,
    text: linkText(card).toLowerCase(),
    fits,
  });

  const multiDay: ExperienceCard[] = [];

  const shuttles: ExperienceCard[] = SHUTTLE_DEPARTURES.map((d, i) => {
    const product = bySlug(d.number <= 2 ? SUNRISE_SHUTTLE : DAY_SHUTTLE);
    const time = d.pickup.banff ?? "";
    const fallbackCad = d.number <= 2 ? 135 : d.number <= 4 ? 120 : 108;
    return linkCard(
      "SHUTTLE",
      {
        key: `shuttle-${d.number}`,
        href: "/shuttles#departures",
        image: SHUTTLE_PHOTOS[i % SHUTTLE_PHOTOS.length],
        badge: "Lake shuttle",
        eyebrow: "Moraine Lake & Lake Louise Shuttle",
        title: `DEPARTURE ${d.number}: ${d.name.toUpperCase()}`,
        facts: [
          { icon: Clock, text: `Banff ${clock(d.pickup.banff!)} · Canmore ${clock(d.pickup.canmore!)}` },
          { icon: CalendarDays, text: LATE_SEASON_DEPARTURES.includes(d.number) ? "June 1–October 12" : "June 1–July 31" },
        ],
        note: `Moraine ${clockRange(d.moraine)} · Louise ${clockRange(d.louise)} · Est. Samson Mall return ${clock(d.returnSamson)}`,
        price: price(d.number <= 2 ? SUNRISE_SHUTTLE : DAY_SHUTTLE) ?? fallbackCad,
        unit: "per person (all ages)",
        noPrice: "Price on request",
      },
      // This departure's own time on the date (or on any date).
      (seats, date) =>
        Boolean(product?.departures.some((dep) => dep.departureTime.slice(0, 5) === time && (!date || dep.date === date) && departureFits(product, dep, seats))),
    );
  });

  const tickets: ExperienceCard[] = tours.filter((t) => t.category === "TICKET").flatMap((t) => tourCard("TICKET", t.slug));

  const shuttleProducts: ExperienceCard[] = [SUNRISE_SHUTTLE, DAY_SHUTTLE].flatMap((slug) => tourCard("SHUTTLE", slug));

  // The owner's lineup (lib/customTours.ts, 2026-12-29): Group Tours 1-3 and Private Tours 1-3, by
  // their catalog tours. A tour the catalog doesn't have yet is left out.
  const lineup = (kind: "group" | "private") =>
    TOUR_LINEUP.filter((t) => t.kind === kind).flatMap((t) =>
      tourCard(kind === "group" ? "SHARED" : "PRIVATE", t.catalogSlug, `${kind === "group" ? "Group" : "Private"} - ${t.title.replace(/^Private /, "")}`, t.image),
    );
  const groupLineup = lineup("group");
  const privateLineup = lineup("private");
  return {
    ALL: [...groupLineup, ...privateLineup, ...shuttleProducts],
    SHARED: groupLineup,
    PRIVATE: privateLineup,
    SHUTTLE: shuttles,
    MULTIDAY: multiDay,
    TICKET: [] as ExperienceCard[],
  };
}

/**
 * Tours trimmed for card lists, so a year of dates (seed-departures.ts) stays small in the page:
 * each departure keeps only what cards, prices and availability read. With `days`, only the
 * departures in the next `days` days are kept (or a tour's first 30, e.g. summer shuttles in
 * winter), which is enough for "from" prices; the first departure with seats after the window is
 * kept too, so a card never says "no dates" when there is one later. `alsoDate` keeps that day's
 * departures as well: the search's chosen date, which can be years ahead (owner, 2026-12-05).
 */
export function toursForCards(tours: TourWithAvailability[], days?: number, alsoDate?: string): TourWithAvailability[] {
  const until = days ? new Date(Date.now() + days * DAY_MS).toISOString().slice(0, 10) : null;
  return tours.map((tour) => {
    const all = Array.isArray(tour.departures) ? tour.departures : [];
    const inWindow = until ? all.filter((d) => d.date <= until || d.date === alsoDate) : all;
    let kept = until && inWindow.length === 0 ? all.slice(0, 30) : inWindow;
    if (until && !kept.some((d) => d.seatsAvailable > 0)) {
      const later = all.find((d) => d.date > until && d.seatsAvailable > 0);
      if (later) kept = [...kept, later];
    }
    return {
      ...tour,
      departures: kept.map(slimDeparture),
    };
  });
}

/**
 * A departure with only what cards, the tour page's calendar and its price panel read: date, time,
 * seats and prices. Booking checks every departure again on the server, so nothing here decides a
 * sale; dropping the bookkeeping fields (booked, held, status, source) roughly halves the page.
 */
export function slimDeparture(d: DepartureAvailability): DepartureAvailability {
  return {
    id: d.id,
    date: d.date,
    departureTime: d.departureTime,
    capacityTotal: d.capacityTotal,
    seatsAvailable: d.seatsAvailable,
    price: d.price,
    childPrice: d.childPrice,
    infantPrice: d.infantPrice,
  } as DepartureAvailability;
}

/**
 * Tours for pages that only draw TourCards (destination pages, "You might also like"): the card
 * trim above, minus the long text and media lists a card never reads, so the page doesn't ship
 * every tour's full description, itinerary tabs and FAQs to the browser.
 */
export function toursForTourCards(tours: TourWithAvailability[], days = 60, alsoDate?: string): TourWithAvailability[] {
  return toursForCards(tours, days, alsoDate).map((tour) => ({
    ...tour,
    description: "",
    exclusions: [],
    whatToBring: [],
    galleryImages: [],
    videos: [],
    tabs: [],
    faqs: [],
  }));
}
