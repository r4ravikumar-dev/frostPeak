// Frost Peak's own (custom) group and private tours, added 2026-12-27 (owner's items 03 and 04).
// Since 2026-12-29 (owner: "abhi wale times se bana do") each one is also a catalog tour with its
// own departures (`catalogSlug`: backend prisma/catalog/extra-products.json, dates from
// backend/scripts/seed-departures.ts), so guests pick a date and book. Until those departures exist
// on a server, the page falls back to the request form (app/contact-us, ?experience=<slug>).
//
// Group Tour 3 and Private Tour 3 (Icefields Parkway & Columbia Icefield) are the existing,
// bookable tours; they are listed here only as links (`existingHref`).
//
// Times, durations and seasons below are Claude's first draft from the existing Banff & Yoho and
// Icefield itineraries: the owner confirms or edits them here (and in seed-departures.ts).

export type CustomTourKind = "group" | "private";

export interface CustomTourStop {
  name: string;
  text: string;
  /** Only in summer (June 1 to October 10). */
  summerOnly?: boolean;
  image?: string;
}

export interface CustomTour {
  slug: string;
  /** The tour's slug in the booking catalog, whose departures this page books. */
  catalogSlug: string;
  kind: CustomTourKind;
  /** "Group Tour 1", "Private Tour 2", ... */
  label: string;
  title: string;
  tagline: string;
  description: string[];
  duration: string;
  departure: string;
  season: string;
  /** Group: per person by age; private: per vehicle by season. null = price on request. */
  price:
    | { kind: "per-person"; adult: number; youth: number; infant: number; note?: string }
    | { kind: "per-vehicle"; summer: number; winter: number }
    | null;
  capacity: string;
  hero: { src: string; alt: string; position?: string };
  gallery: { src: string; alt: string }[];
  steps: { time: string; text: string }[];
  stops: CustomTourStop[];
  inclusions: string[];
  exclusions: string[];
  goodToKnow: string[];
}

/** The 3 group and 3 private tours, in menu order; tour 3 of each points at the existing page. */
export const TOUR_LINEUP: { kind: CustomTourKind; label: string; title: string; href: string; line: string; image: string; catalogSlug: string }[] = [
  { kind: "group", label: "Group Tour 1", title: "Banff, Lake Louise & Moraine Lake", href: "/group-tours/banff-lake-louise-moraine-lake", catalogSlug: "group-tour-banff-lake-louise-moraine-lake", line: "The three icons of Banff National Park in one day", image: "/media/photos/moraine-lake-ten-peaks.webp" },
  { kind: "group", label: "Group Tour 2", title: "Yoho National Park & Emerald Lake", href: "/group-tours/yoho-emerald-lake", catalogSlug: "group-tour-yoho-emerald-lake", line: "Waterfalls, a natural bridge and Yoho's jewel", image: "/media/photos/emerald-lake-island.webp" },
  { kind: "group", label: "Group Tour 3", title: "Icefields Parkway & Columbia Icefield", href: "/shared-tours-icefields-jasper", catalogSlug: "shared-tours-icefields-jasper", line: "Glacier-fed lakes to the Athabasca Glacier", image: "/media/photos/columbia-icefield-athabasca-glacier-card.webp" },
  { kind: "private", label: "Private Tour 1", title: "Private Banff & Lake Louise", href: "/private-tours/banff-lake-louise", catalogSlug: "private-tour-banff-lake-louise", line: "Your vehicle and guide through Banff's highlights", image: "/media/photos/lake-louise-canoe.webp" },
  { kind: "private", label: "Private Tour 2", title: "Private Yoho National Park", href: "/private-tours/yoho-national-park", catalogSlug: "private-tour-yoho-national-park", line: "Yoho at your own pace, just your group", image: "/media/photos/emerald-lake-misty.webp" },
  { kind: "private", label: "Private Tour 3", title: "Private Icefields Parkway & Columbia Icefield", href: "/icefields-jasper-private-tour", catalogSlug: "icefields-jasper-private-tour", line: "The Icefields Parkway in your own vehicle", image: "/media/photos/peyto-lake.webp" },
];

const GUIDE_CALL = "Your guide contacts you the evening before, between 6 and 9 PM, to confirm the exact pickup time.";
const SUMMER = "June 1 to October 10";

/** Current prices of the existing Banff & Yoho tours (owner's 2026-11-04 pricing). */
const GROUP_PRICE = { kind: "per-person" as const, adult: 220, youth: 220, infant: 170 };
const PRIVATE_PRICE = { kind: "per-vehicle" as const, summer: 1750, winter: 1240 };

const PRIVATE_INCLUDED = [
  "Private vehicle exclusively for your group (luxury SUV up to 6 guests, executive van up to 13)",
  "Dedicated local driver-guide for the whole day",
  "Doorstep pickup and drop-off in Banff or Canmore",
  "Required national park admission",
  "Bottled water",
  "Taxes and mandatory fees",
];
const PRIVATE_EXCLUDED = ["Meals", "Optional activity tickets (gondola, cruises, canoe rental)", "Gratuities", "Personal expenses"];
const GROUP_INCLUDED = [
  "Professional local guide",
  "Comfortable small-group vehicle",
  "Pickup and drop-off in Banff and Canmore",
  "Required national park admission",
  "Bottled water",
  "Taxes and required fees",
];
const GROUP_EXCLUDED = ["Lunch", "Optional activities and rentals", "Gratuities", "Personal expenses"];

const WEATHER = "Mountain weather changes quickly: bring layers and comfortable walking shoes.";
const ADJUST = "Stops may change because of road closures, weather, parking or park restrictions.";
const WILDLIFE = "Wildlife sightings are possible but can't be guaranteed.";

export const CUSTOM_TOURS: CustomTour[] = [
  {
    slug: "banff-lake-louise-moraine-lake",
    catalogSlug: "group-tour-banff-lake-louise-moraine-lake",
    kind: "group",
    label: "Group Tour 1",
    title: "Banff, Lake Louise & Moraine Lake",
    tagline: "The three icons of Banff National Park in one unhurried day.",
    description: [
      "Private cars can no longer drive to Moraine Lake, and Lake Louise parking fills before sunrise. This small-group tour takes care of both: an expert local guide, a comfortable vehicle and the time to enjoy each place properly.",
      "You'll stand beside the turquoise water of Lake Louise below the Victoria Glacier, see the Valley of the Ten Peaks reflected in Moraine Lake, drive the Bow Valley Parkway and finish in and around the town of Banff, with stories of the parks, the railway and the wildlife along the way.",
    ],
    duration: "About 8 hours",
    departure: "Pickup from about 7:30 AM in Canmore and 8:00 AM in Banff",
    season: SUMMER,
    price: GROUP_PRICE,
    capacity: "Small group, up to 12 guests",
    hero: { src: "/media/photos/moraine-lake-ten-peaks.webp", alt: "Moraine Lake and the Valley of the Ten Peaks", position: "50% 55%" },
    gallery: [
      { src: "/media/photos/lake-louise-red-canoes.webp", alt: "Red canoes on Lake Louise" },
      { src: "/media/photos/moraine-lake-rockpile-view.webp", alt: "Moraine Lake from the Rockpile" },
      { src: "/media/photos/morants-curve-summer.webp", alt: "Morant's Curve on the Bow Valley Parkway" },
    ],
    steps: [
      { time: "7:30 – 8:00 AM", text: `Hotel pickup in Canmore, then Banff. ${GUIDE_CALL}` },
      { time: "Morning", text: "Moraine Lake and the Valley of the Ten Peaks, then Lake Louise below the Victoria Glacier." },
      { time: "Midday", text: "Lunch stop in Lake Louise Village (lunch not included)." },
      { time: "Afternoon", text: "The Bow Valley Parkway and Morant's Curve, Johnston Canyon, then Banff: Surprise Corner, Bow Falls and Lake Minnewanka." },
      { time: "3:30 – 4:00 PM", text: "Back in Banff around 3:30 PM and Canmore around 4:00 PM." },
    ],
    stops: [
      { name: "Moraine Lake", text: "About 1 hour in the Valley of the Ten Peaks, with time to climb the Rockpile.", summerOnly: true, image: "/media/photos/moraine-lake-classic.webp" },
      { name: "Lake Louise", text: "About 1 hour on the shore below the Victoria Glacier.", image: "/media/photos/lake-louise-shoreline.webp" },
      { name: "Lake Louise Village", text: "About 45 minutes for lunch and coffee.", image: "/media/photos/lake-louise-chateau-view.webp" },
      { name: "Morant's Curve", text: "The classic Bow River railway view on the Bow Valley Parkway.", image: "/media/photos/morants-curve-summer.webp" },
      { name: "Johnston Canyon", text: "About 1 hour on the canyon walkways to the Lower Falls.", image: "/media/photos/johnston-canyon.webp" },
      { name: "Surprise Corner & Bow Falls", text: "Views of the Fairmont Banff Springs and the Bow River falls.", image: "/media/photos/bow-falls.webp" },
      { name: "Lake Minnewanka", text: "About 20 minutes beside Banff's largest lake.", image: "/media/photos/lake-minnewanka-boat.jpg" },
    ],
    inclusions: [...GROUP_INCLUDED.slice(0, 4), "Moraine Lake access", ...GROUP_INCLUDED.slice(4)],
    exclusions: GROUP_EXCLUDED,
    goodToKnow: ["Short, easy walks; Johnston Canyon has some stairs and slopes.", WEATHER, ADJUST, WILDLIFE],
  },
  {
    slug: "yoho-emerald-lake",
    catalogSlug: "group-tour-yoho-emerald-lake",
    kind: "group",
    label: "Group Tour 2",
    title: "Yoho National Park & Emerald Lake",
    tagline: "Thundering waterfalls, a natural bridge and Yoho's jewel of a lake.",
    description: [
      "Just across the Continental Divide from Lake Louise, Yoho National Park is quieter, wilder and full of falling water. Its name comes from a Cree expression of awe, and it earns it.",
      "With a small group and an expert guide you'll walk the shore of Emerald Lake, watch the Kicking Horse River carve through the Natural Bridge, see Takakkaw Falls drop from the cliffs and learn how the railway's Spiral Tunnels conquered the Kicking Horse Pass.",
    ],
    duration: "About 8 hours",
    departure: "Pickup from about 8:00 AM in Canmore and 8:30 AM in Banff",
    season: "Year round · Takakkaw Falls and the Spiral Tunnels from late June to early October",
    price: GROUP_PRICE,
    capacity: "Small group, up to 12 guests",
    hero: { src: "/media/photos/emerald-lake-island.webp", alt: "Emerald Lake in Yoho National Park", position: "50% 50%" },
    gallery: [
      { src: "/media/photos/emerald-lake-lodge.webp", alt: "Emerald Lake Lodge" },
      { src: "/media/photos/natural-bridge.webp", alt: "The Natural Bridge on the Kicking Horse River" },
      { src: "/media/photos/wapta-falls.webp", alt: "Wapta Falls" },
    ],
    steps: [
      { time: "8:00 – 8:30 AM", text: `Hotel pickup in Canmore, then Banff. ${GUIDE_CALL}` },
      { time: "Morning", text: "Over the Kicking Horse Pass to the Spiral Tunnels viewpoint and Takakkaw Falls (summer)." },
      { time: "Midday", text: "Lunch stop in the village of Field (lunch not included), then the Natural Bridge." },
      { time: "Afternoon", text: "Emerald Lake with time to walk the shore or rent a canoe, then Wapta Falls or Morant's Curve on the way back." },
      { time: "4:00 – 4:30 PM", text: "Back in Banff around 4:00 PM and Canmore around 4:30 PM." },
    ],
    stops: [
      { name: "Spiral Tunnels Viewpoint", text: "About 15 minutes at the railway's famous loop tunnels.", summerOnly: true },
      { name: "Takakkaw Falls", text: "About 45 minutes at one of Canada's highest waterfalls.", summerOnly: true },
      { name: "Field", text: "About 45 minutes for lunch in Yoho's railway village." },
      { name: "Natural Bridge", text: "About 15 minutes where the Kicking Horse River cuts through the rock.", image: "/media/photos/natural-bridge.webp" },
      { name: "Emerald Lake", text: "About 1 hour 15 minutes: walk the shore or rent a canoe.", image: "/media/photos/emerald-lake-misty.webp" },
      { name: "Wapta Falls", text: "A short forest walk to a wide, powerful waterfall (summer, time allowing).", summerOnly: true, image: "/media/photos/wapta-falls.webp" },
    ],
    inclusions: GROUP_INCLUDED,
    exclusions: [...GROUP_EXCLUDED.slice(0, 1), "Canoe rental at Emerald Lake", ...GROUP_EXCLUDED.slice(2)],
    goodToKnow: [
      "In winter (October 11 to May 31) the Yoho Valley Road is closed: Takakkaw Falls and the Spiral Tunnels are replaced by a longer Emerald Lake visit and Morant's Curve.",
      WEATHER,
      ADJUST,
      WILDLIFE,
    ],
  },
  {
    slug: "banff-lake-louise",
    catalogSlug: "private-tour-banff-lake-louise",
    kind: "private",
    label: "Private Tour 1",
    title: "Private Banff & Lake Louise",
    tagline: "Your own vehicle and guide through Banff's greatest places, at your pace.",
    description: [
      "A private day in Banff National Park, built around you. Your dedicated driver-guide collects you at your door and the day goes where you want it to: longer at Moraine Lake for photographs, a canoe on Lake Louise, a gondola ride above Banff or a quiet coffee in Lake Louise Village.",
      "We suggest an itinerary below. Tell us what matters most when you book and your guide shapes the day around it.",
    ],
    duration: "About 8 hours (extendable)",
    departure: "8:00 AM pickup from your hotel in Banff or Canmore",
    season: `Year round · Moraine Lake ${SUMMER}`,
    price: PRIVATE_PRICE,
    capacity: "Luxury SUV up to 6 guests · executive van up to 13 guests",
    hero: { src: "/media/photos/lake-louise-canoe.webp", alt: "A canoe on Lake Louise", position: "50% 50%" },
    gallery: [
      { src: "/media/photos/cadillac-escalade-mountains.webp", alt: "Frost Peak's luxury SUV in the mountains" },
      { src: "/media/photos/moraine-lake-red-canoes.webp", alt: "Canoes at Moraine Lake" },
      { src: "/media/photos/sprinter-cabin-leather-seats.webp", alt: "Leather seats in the executive van" },
    ],
    steps: [
      { time: "Morning", text: "Doorstep pickup in Banff or Canmore. Moraine Lake early, before the crowds (summer), then Lake Louise." },
      { time: "Midday", text: "Lunch where you like: Lake Louise Village, the Fairmont Chateau or a picnic stop (not included)." },
      { time: "Afternoon", text: "Bow Valley Parkway and Johnston Canyon, then Banff: Vermilion Lakes, Surprise Corner, Bow Falls, or the Banff Gondola." },
      { time: "Late afternoon", text: "Drop-off at your hotel, about 8 hours after pickup." },
    ],
    stops: [
      { name: "Moraine Lake", text: "As long as you like in the Valley of the Ten Peaks.", summerOnly: true, image: "/media/photos/moraine-lake-perfect-reflection.webp" },
      { name: "Lake Louise", text: "Walk the lakeshore or paddle a canoe (rental not included).", image: "/media/photos/lake-louise-sunrise.webp" },
      { name: "Johnston Canyon", text: "Canyon walkways to the Lower or Upper Falls.", image: "/media/photos/johnston-canyon.webp" },
      { name: "Vermilion Lakes", text: "Mount Rundle reflected in still water.", image: "/media/photos/vermilion-lakes-mount-rundle.webp" },
      { name: "Banff Gondola", text: "Optional ride to the summit of Sulphur Mountain (tickets extra).", image: "/media/photos/banff-gondola-summit.jpg" },
      { name: "Lake Minnewanka & Two Jack Lake", text: "Banff's largest lake and its most photographed reflection.", image: "/media/photos/lake-minnewanka-classic-cruise.jpg" },
    ],
    inclusions: [...PRIVATE_INCLUDED.slice(0, 4), "Moraine Lake access (summer)", ...PRIVATE_INCLUDED.slice(4)],
    exclusions: PRIVATE_EXCLUDED,
    goodToKnow: ["Change stops and pacing with your guide on the day, within the booked time.", "Child seats on request.", WEATHER, ADJUST],
  },
  {
    slug: "yoho-national-park",
    catalogSlug: "private-tour-yoho-national-park",
    kind: "private",
    label: "Private Tour 2",
    title: "Private Yoho National Park",
    tagline: "Waterfalls, glacier lakes and mountain railways, with just your group.",
    description: [
      "Yoho is the national park many visitors miss, and the one many guides love most. On a private day your guide takes you over the Kicking Horse Pass at your pace, with time for the walks, photographs and quiet moments a group schedule can't allow.",
      "Start with our suggested route below, then add Lake Louise on the way, a longer Emerald Lake walk or a canoe, and we'll plan the day with you.",
    ],
    duration: "About 8 hours (extendable)",
    departure: "8:00 AM pickup from your hotel in Banff or Canmore",
    season: "Year round · Takakkaw Falls late June to early October",
    price: PRIVATE_PRICE,
    capacity: "Luxury SUV up to 6 guests · executive van up to 13 guests",
    hero: { src: "/media/photos/emerald-lake-misty.webp", alt: "Morning mist on Emerald Lake", position: "50% 50%" },
    gallery: [
      { src: "/media/photos/emerald-lake-island.webp", alt: "Emerald Lake" },
      { src: "/media/photos/sprinter-black-exterior.webp", alt: "Frost Peak's executive van" },
      { src: "/media/photos/wapta-falls.webp", alt: "Wapta Falls" },
    ],
    steps: [
      { time: "Morning", text: "Doorstep pickup. Over the Kicking Horse Pass to the Spiral Tunnels and Takakkaw Falls (summer)." },
      { time: "Midday", text: "Lunch in Field or at Emerald Lake Lodge (not included)." },
      { time: "Afternoon", text: "Natural Bridge, Emerald Lake at your own pace, then Wapta Falls or Lake Louise on the way back." },
      { time: "Late afternoon", text: "Drop-off at your hotel, about 8 hours after pickup." },
    ],
    stops: [
      { name: "Takakkaw Falls", text: "One of Canada's highest waterfalls, at the end of the Yoho Valley Road.", summerOnly: true },
      { name: "Spiral Tunnels", text: "The railway's famous loop tunnels through the mountains.", summerOnly: true },
      { name: "Natural Bridge", text: "The Kicking Horse River cutting through solid rock.", image: "/media/photos/natural-bridge.webp" },
      { name: "Emerald Lake", text: "Walk the lakeshore trail or paddle a canoe (rental not included).", image: "/media/photos/emerald-lake-lodge.webp" },
      { name: "Wapta Falls", text: "A forest walk to a wide, powerful waterfall.", summerOnly: true, image: "/media/photos/wapta-falls.webp" },
      { name: "Lake Louise (optional)", text: "Add the famous lake on the way there or back.", image: "/media/photos/lake-louise-from-chateau.webp" },
    ],
    inclusions: PRIVATE_INCLUDED,
    exclusions: PRIVATE_EXCLUDED,
    goodToKnow: [
      "In winter the Yoho Valley Road is closed; your guide plans a winter route with Emerald Lake, the Natural Bridge and frozen waterfalls.",
      "Change stops and pacing with your guide on the day, within the booked time.",
      WEATHER,
      ADJUST,
    ],
  },
];

export const customTour = (kind: CustomTourKind, slug: string) => CUSTOM_TOURS.find((t) => t.kind === kind && t.slug === slug);
export const customTourBySlug = (slug: string) => CUSTOM_TOURS.find((t) => t.slug === slug);
/** The custom tour whose catalog product has this slug (its /<slug> page redirects to the custom page). */
export const customTourByCatalogSlug = (slug: string) => CUSTOM_TOURS.find((t) => t.catalogSlug === slug);

export const customTourPath = (t: CustomTour) => `/${t.kind === "group" ? "group-tours" : "private-tours"}/${t.slug}`;

export const cad = (n: number) => "CAD $" + n.toLocaleString("en-CA");

/** Short price line, e.g. "From CAD $220 per person". */
export function priceLine(t: CustomTour): string {
  if (!t.price) return "Price on request";
  if (t.price.kind === "per-person") return `From ${cad(Math.min(t.price.adult, t.price.youth))} per person`;
  return `From ${cad(Math.min(t.price.summer, t.price.winter))} per vehicle`;
}
