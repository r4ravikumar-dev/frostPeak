// Frost Peak's own (custom) group and private tours, added 2026-12-27 (owner's items 03 and 04).
// Since 2026-12-29 (owner: "abhi wale times se bana do") each one is also a catalog tour with its
// own departures (`catalogSlug`: backend prisma/catalog/extra-products.json, dates from
// backend/scripts/seed-departures.ts), so guests pick a date and book. Until those departures exist
// on a server, the page falls back to the request form (app/contact-us, ?experience=<slug>).
//
// Group Tour 3 and Private Tour 3 (Icefields Parkway & Columbia Icefield) are the existing catalog
// tours (shared-tours-icefields-jasper, icefields-jasper-private-tour). Since 2026-12-30 they use
// this page too, so all six tours share one Frost Peak layout; their old /<slug> URLs redirect here.
// Their itineraries, prices and terms follow the owner's existing tour content (lib/itineraries.ts).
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
  /** Short list under the facts: the moments the tour is booked for. */
  highlights: string[];
  /** Prices by season, as shown on the page (checkout charges the departure's own price). */
  priceTable: { season: string; rows: [string, string][] }[];
  /** Heading for `steps`/`stops` when the tour also has a winter itinerary. */
  summerHeading?: string;
  winter?: { heading: string; note: string; steps: { time: string; text: string }[]; stops: CustomTourStop[] };
  /** Extra sections under the itinerary (e.g. what happens if the glacier activities can't run). */
  notes?: { heading: string; body: string[] }[];
}

/** The 3 group and 3 private tours, in menu order; tour 3 of each points at the existing page. */
export const TOUR_LINEUP: { kind: CustomTourKind; label: string; title: string; href: string; line: string; image: string; catalogSlug: string }[] = [
  { kind: "group", label: "Group Tour 1", title: "Banff, Lake Louise & Moraine Lake", href: "/group-tours/banff-lake-louise-moraine-lake", catalogSlug: "group-tour-banff-lake-louise-moraine-lake", line: "The three icons of Banff National Park in one day", image: "/media/photos/moraine-lake-classic.webp" },
  { kind: "group", label: "Group Tour 2", title: "Yoho National Park & Emerald Lake", href: "/group-tours/yoho-emerald-lake", catalogSlug: "group-tour-yoho-emerald-lake", line: "Waterfalls, a natural bridge and Yoho's jewel", image: "/media/photos/emerald-lake-island.webp" },
  { kind: "group", label: "Group Tour 3", title: "Icefields Parkway & Columbia Icefield", href: "/group-tours/columbia-icefield", catalogSlug: "shared-tours-icefields-jasper", line: "Glacier-fed lakes to the Athabasca Glacier", image: "/media/photos/columbia-icefield-athabasca-glacier-card.webp" },
  { kind: "private", label: "Private Tour 1", title: "Private Banff & Lake Louise", href: "/private-tours/banff-lake-louise", catalogSlug: "private-tour-banff-lake-louise", line: "Your vehicle and guide through Banff's highlights", image: "/media/photos/lake-louise-canoe.webp" },
  { kind: "private", label: "Private Tour 2", title: "Private Yoho National Park", href: "/private-tours/yoho-national-park", catalogSlug: "private-tour-yoho-national-park", line: "Yoho at your own pace, just your group", image: "/media/photos/emerald-lake-misty.webp" },
  { kind: "private", label: "Private Tour 3", title: "Private Icefields Parkway & Columbia Icefield", href: "/private-tours/icefields-parkway", catalogSlug: "icefields-jasper-private-tour", line: "The Icefields Parkway in your own vehicle", image: "/media/photos/peyto-lake.webp" },
];

const GUIDE_CALL = "Your guide contacts you the evening before, between 6 and 9 PM, to confirm the exact pickup time.";
const SUMMER = "June 1 to October 10";

/** Current prices of the existing Banff & Yoho tours (owner's 2026-11-04 pricing). */
const GROUP_PRICE = { kind: "per-person" as const, adult: 220, youth: 220, infant: 170 };
const PRIVATE_PRICE = { kind: "per-vehicle" as const, summer: 1750, winter: 1240 };

const GROUP_ROWS: [string, string][] = [
  ["Adult (16+)", "CAD $220"],
  ["Youth (6–15)", "CAD $220"],
  ["Infant (0–5)", "CAD $170"],
];
const PRIVATE_TABLE = [
  { season: "Summer · June 1 – October 10", rows: [["Whole vehicle, up to 13 guests", "CAD $1,750"]] as [string, string][] },
  { season: "Winter · October 11 – May 31", rows: [["Whole vehicle, up to 13 guests", "CAD $1,240"]] as [string, string][] },
];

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
    highlights: ["Moraine Lake and the Valley of the Ten Peaks", "Lake Louise below the Victoria Glacier", "Johnston Canyon walkways to the Lower Falls", "Morant's Curve on the Bow Valley Parkway", "Bow Falls and Surprise Corner in Banff", "No parking or shuttle bookings to worry about"],
    priceTable: [{ season: "June 1 – October 10", rows: GROUP_ROWS }],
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
    hero: { src: "/media/photos/moraine-lake-classic.webp", alt: "Moraine Lake and the Valley of the Ten Peaks", position: "50% 50%" },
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
      { name: "Moraine Lake", text: "About 1 hour in the Valley of the Ten Peaks, with time to climb the Rockpile.", summerOnly: true, image: "/media/photos/moraine-lake-perfect-reflection.webp" },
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
    highlights: ["Emerald Lake, with time to walk the shore", "The Natural Bridge on the Kicking Horse River", "Takakkaw Falls, one of Canada's highest (summer)", "The railway's Spiral Tunnels (summer)", "Lunch in the railway village of Field", "Small group with a local guide"],
    priceTable: [{ season: "Year round", rows: GROUP_ROWS }],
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
      { name: "Takakkaw Falls", text: "About 45 minutes at one of Canada's highest waterfalls.", summerOnly: true, image: "/media/site/takakkaw-falls-wapta-mountain.webp" },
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
    slug: "columbia-icefield",
    catalogSlug: "shared-tours-icefields-jasper",
    kind: "group",
    label: "Group Tour 3",
    title: "Icefields Parkway & Columbia Icefield",
    tagline: "Glacier-fed lakes, the Athabasca Glacier and a glass walkway over the Sunwapta Valley.",
    description: [
      "The Icefields Parkway runs north from Lake Louise through a corridor of peaks, hanging glaciers and lakes so blue they look painted. This small-group day follows it to the Columbia Icefield, the largest body of ice in the Rockies.",
      "From mid-May to early October your ticket includes the Ice Explorer onto the Athabasca Glacier and the Columbia Icefield Skywalk; we book the activity times for you. In winter the route turns east to Abraham Lake instead, where the frozen surface can hold columns of trapped bubbles.",
    ],
    duration: "9–11 hours (up to 12 if the glacier activities can't run)",
    departure: "Pickup from about 7:30 AM in Canmore and 8:00 AM in Banff",
    season: "Year round · Icefield activities May 15 to October 10, Abraham Lake in winter",
    price: GROUP_PRICE,
    capacity: "Small group",
    hero: { src: "/media/photos/columbia-icefield-athabasca-glacier-master.jpg", alt: "The Athabasca Glacier at the Columbia Icefield", position: "50% 55%" },
    gallery: [
      { src: "/media/photos/columbia-icefield-skywalk-guests.jpg", alt: "Guests on the Columbia Icefield Skywalk" },
      { src: "/media/photos/bow-lake-reflection.webp", alt: "Bow Lake reflection" },
      { src: "/media/photos/peyto-lake.webp", alt: "Peyto Lake from the lookout" },
    ],
    summerHeading: "Summer · May 15 – October 10",
    steps: [
      { time: "7:30 – 8:00 AM", text: "Pickup in Canmore, then Banff. We contact you the day before with your pickup time and your driver-guide's name and number." },
      { time: "Morning", text: "North on the Icefields Parkway: Bow Lake, the Crowfoot Glacier, Peyto Lake and Waterfowl Lakes." },
      { time: "Midday", text: "Columbia Icefield: the Ice Explorer onto the Athabasca Glacier and the Skywalk (about 2½ hours for both, at times we reserve), plus a one-hour lunch break at the Icefield Centre (lunch not included)." },
      { time: "Afternoon", text: "Back south along the Parkway, with the light on the other side of the valley." },
      { time: "Evening", text: "Back in Banff and Canmore. Traffic, weather and road conditions can change the return time." },
    ],
    stops: [
      { name: "Bow Lake", text: "About 30 minutes beside a glacier-fed lake below Crowfoot Mountain.", image: "/media/photos/bow-lake-dock-sunrise.webp" },
      { name: "Crowfoot Glacier", text: "A 15-minute roadside view of the glacier clinging to the cliffs.", image: "/media/photos/icefields-parkway-crowfoot.webp" },
      { name: "Peyto Lake", text: "About 30 minutes, with a short uphill walk to the lookout over the wolf-shaped lake.", image: "/media/photos/peyto-lake-valley.webp" },
      { name: "Waterfowl Lakes", text: "A 15-minute photo stop framed by the Parkway's rugged peaks." },
      { name: "Ice Explorer", text: "Ride a giant all-terrain vehicle onto the Athabasca Glacier and walk on the ice. Included May 15 to October 10.", summerOnly: true, image: "/media/photos/columbia-icefield-ice-explorer.jpg" },
      { name: "Columbia Icefield Skywalk", text: "A glass-floored walkway 280 metres above the Sunwapta Valley. Included May 15 to October 10.", summerOnly: true, image: "/media/photos/columbia-icefield-skywalk-guests.jpg" },
      { name: "Lunch at the Icefield Centre", text: "A one-hour break facing the glacier. Buy lunch there or bring your own (not included).", summerOnly: true, image: "/media/photos/athabasca-glacier.webp" },
    ],
    winter: {
      heading: "Winter · October 11 – May 14",
      note: "Abraham Lake replaces the Columbia Icefield Centre; the Ice Explorer and Skywalk don't run in winter. Bring a packed lunch, or ask for a quick morning stop in Lake Louise Village to buy food. Eating in the vehicle is fine on the winter tour.",
      steps: [
        { time: "7:30 – 8:00 AM", text: "Pickup in Canmore, then Banff. We contact you the day before with your pickup time and guide." },
        { time: "Morning", text: "Bow Lake, the Crowfoot Glacier lookout, Peyto Lake and Waterfowl Lakes under snow." },
        { time: "Midday", text: "Abraham Lake, normally 30–45 minutes (up to 90 when lunch is taken there). No scheduled restaurant stop." },
        { time: "Afternoon", text: "Scenic drive back to Banff and Canmore." },
        { time: "Evening", text: "Back in Banff and Canmore. Winter roads can change the return time." },
      ],
      stops: [
        { name: "Bow Lake", text: "About 30 minutes at the frozen lake below Crowfoot Mountain.", image: "/media/photos/bow-lake-dock.webp" },
        { name: "Crowfoot Glacier Lookout", text: "A 15-minute roadside view of the glacier.", image: "/media/photos/icefields-parkway-crowfoot.webp" },
        { name: "Peyto Lake", text: "About 30 minutes; the short uphill walk may be snowy or icy.", image: "/media/photos/peyto-lake.webp" },
        { name: "Waterfowl Lakes", text: "A 15-minute photo stop." },
        { name: "Abraham Lake", text: "When the lake is frozen and your guide judges it safe, walk onto the ice to look for frozen bubbles; otherwise a shoreline walk. Bubbles and ice access aren't guaranteed. Ice cleats provided where needed." },
      ],
    },
    notes: [
      {
        heading: "If the glacier activities can't run",
        body: [
          "We continue along the Parkway to Athabasca Falls and Sunwapta Falls instead, with lunch still at the Icefield Centre. The day can then run up to 12 hours. The tour doesn't go into Jasper town.",
          "Ice Explorer and Skywalk refunds follow the attraction operator's decision: any ticket refund we receive is passed to you. A cancelled attraction on its own doesn't make the whole tour refundable.",
        ],
      },
    ],
    highlights: ["Ice Explorer onto the Athabasca Glacier (summer)", "The glass-floored Skywalk (summer)", "Peyto Lake from the lookout", "Bow Lake and the Crowfoot Glacier", "Abraham Lake's frozen bubbles (winter)", "Activity tickets booked for you"],
    priceTable: [
      { season: "Summer · May 15 – October 10 · Ice Explorer & Skywalk included", rows: [["Adult (16+)", "CAD $320"], ["Youth (6–15)", "CAD $280"], ["Infant (0–5)", "CAD $170"]] },
      { season: "Winter · October 11 – May 14", rows: GROUP_ROWS },
    ],
    inclusions: [
      "Professional local driver-guide",
      "Air-conditioned small-group vehicle",
      "Pickup and drop-off in Banff and Canmore",
      "Park admission",
      "Drinking water",
      "Ice Explorer and Skywalk tickets (May 15 – October 10), with times arranged by us",
      "Ice cleats where needed (winter)",
      "Taxes and mandatory fees",
    ],
    exclusions: ["Meals (summer lunch at the Icefield Centre; packed lunch in winter)", "Gratuities", "Personal expenses"],
    goodToKnow: [
      "The Peyto Lake lookout is a short uphill walk; winter paths may be snowy or icy.",
      "Our vehicles have no wheelchair ramp, but we can carry folding wheelchairs and walkers. Tell us about any mobility needs before booking.",
      "Every child, including infants, takes a seat. Send us each child's age, height and weight so we can arrange child seats.",
      "The Parkway is colder than Banff: bring a warm layer.",
      WILDLIFE,
    ],
  },
  {
    slug: "banff-lake-louise",
    catalogSlug: "private-tour-banff-lake-louise",
    highlights: ["Only your group in the vehicle, door to door", "Moraine Lake early, before the crowds (summer)", "Lake Louise at your own pace", "Johnston Canyon and the Bow Valley Parkway", "Add the Banff Gondola or a canoe if you like", "Change stops with your guide on the day"],
    priceTable: PRIVATE_TABLE,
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
    highlights: ["Only your group in the vehicle, door to door", "Emerald Lake as long as you like", "Takakkaw Falls and the Spiral Tunnels (summer)", "The Natural Bridge and Wapta Falls", "Add Lake Louise on the way", "Change stops with your guide on the day"],
    priceTable: PRIVATE_TABLE,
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
      { name: "Takakkaw Falls", text: "One of Canada's highest waterfalls, at the end of the Yoho Valley Road.", summerOnly: true, image: "/media/site/takakkaw-falls-wapta-mountain.webp" },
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

  {
    slug: "icefields-parkway",
    catalogSlug: "icefields-jasper-private-tour",
    kind: "private",
    label: "Private Tour 3",
    title: "Private Icefields Parkway & Columbia Icefield",
    tagline: "One of the world's great mountain drives, in your own vehicle with your own guide.",
    description: [
      "Drive the Icefields Parkway with only your group onboard. Your driver-guide collects you at your door, stops wherever the light is good and plans the day around what you want to see, from Bow Lake at first light to the edge of the Athabasca Glacier.",
      "In summer you can add the Ice Explorer and Skywalk as one combined experience: tell us when you book and we arrange the tickets and send a separate invoice. From October 11 the route turns to Abraham Lake and its frozen bubbles.",
    ],
    duration: "About 10–12 hours, door to door",
    departure: "Doorstep pickup in Banff, Canmore or Lake Louise at a time agreed with you",
    season: "Year round · Columbia Icefield June 1 to October 10, Abraham Lake in winter",
    price: PRIVATE_PRICE,
    capacity: "Luxury SUV up to 6 guests · executive van up to 13 guests",
    hero: { src: "/media/photos/bow-lake-crowfoot-mountain.webp", alt: "Bow Lake below Crowfoot Mountain", position: "50% 50%" },
    gallery: [
      { src: "/media/photos/columbia-icefield-ice-explorer.jpg", alt: "The Ice Explorer on the Athabasca Glacier" },
      { src: "/media/photos/cadillac-escalade-mountains.webp", alt: "Frost Peak's luxury SUV in the mountains" },
      { src: "/media/photos/peyto-lake.webp", alt: "Peyto Lake" },
    ],
    summerHeading: "Summer · June 1 – October 10",
    steps: [
      { time: "Morning", text: "Doorstep pickup in Banff, Canmore or Lake Louise. Your guide contacts you the evening before, between 6 and 9 PM, to confirm the time." },
      { time: "Morning", text: "Bow Lake, the Crowfoot Glacier, Peyto Lake and Waterfowl Lakes, as long as you like at each." },
      { time: "Midday", text: "Columbia Icefield: the optional Ice Explorer + Skywalk (about 2½ hours, if booked) and lunch at the Icefield Centre (not included)." },
      { time: "Afternoon", text: "Back along the Parkway, with any stops you missed on the way up." },
      { time: "Evening", text: "Drop-off at your accommodation. Traffic, weather and road conditions can change the return time." },
    ],
    stops: [
      { name: "Bow Lake", text: "A glacier-fed lake below Crowfoot Mountain.", image: "/media/photos/bow-lake-dock-sunrise.webp" },
      { name: "Crowfoot Glacier", text: "The glacier clinging to the cliffs above the road.", image: "/media/photos/icefields-parkway-crowfoot.webp" },
      { name: "Peyto Lake", text: "A short uphill walk to the lookout over the wolf-shaped lake.", image: "/media/photos/peyto-lake-valley.webp" },
      { name: "Waterfowl Lakes", text: "A quiet photo stop framed by rugged peaks." },
      { name: "Ice Explorer + Skywalk (optional)", text: "Offered together, June 1 to October 10, at extra cost. We arrange tickets and invoice them separately; the day is planned around your reserved times.", summerOnly: true, image: "/media/photos/columbia-icefield-ice-explorer.jpg" },
      { name: "Lunch at the Icefield Centre", text: "A lunch break facing the Athabasca Glacier, separate from the activity time (lunch not included).", summerOnly: true, image: "/media/photos/athabasca-glacier.webp" },
    ],
    winter: {
      heading: "Winter · October 11 – May 31",
      note: "Abraham Lake replaces the Columbia Icefield; the Ice Explorer and Skywalk don't run. Bring a packed lunch, or ask for a morning stop in Lake Louise Village to buy food; lunch is planned at Abraham Lake.",
      steps: [
        { time: "Morning", text: "Doorstep pickup. Your guide contacts you the evening before to confirm the time." },
        { time: "Morning", text: "Optional food stop in Lake Louise Village, then Bow Lake, the Crowfoot Glacier lookout, Peyto Lake and Waterfowl Lakes." },
        { time: "Midday", text: "Abraham Lake, with lunch." },
        { time: "Evening", text: "Drop-off at your accommodation. Winter roads can change the return time." },
      ],
      stops: [
        { name: "Bow Lake", text: "The frozen lake below Crowfoot Mountain.", image: "/media/photos/bow-lake-dock.webp" },
        { name: "Crowfoot Glacier Lookout", text: "The glacier above the road.", image: "/media/photos/icefields-parkway-crowfoot.webp" },
        { name: "Peyto Lake", text: "The lookout walk may be snowy or icy.", image: "/media/photos/peyto-lake.webp" },
        { name: "Waterfowl Lakes", text: "A quiet photo stop." },
        { name: "Abraham Lake", text: "When the lake is frozen and your guide judges it safe, walk onto the ice to look for frozen bubbles; otherwise a shoreline walk. Conditions decide." },
      ],
    },
    notes: [
      {
        heading: "If the glacier experience is cancelled",
        body: [
          "If the tour still runs, your guide takes you to Athabasca Falls and Sunwapta Falls instead. Attraction refunds follow the operator's policy. If we cancel the whole tour, you get a full refund.",
        ],
      },
    ],
    highlights: ["Only your group in the vehicle, door to door", "Bow Lake and Peyto Lake at your pace", "Optional Ice Explorer + Skywalk (summer)", "Lunch facing the Athabasca Glacier (summer)", "Abraham Lake's frozen bubbles (winter)", "Change stops with your guide on the day"],
    priceTable: [
      ...PRIVATE_TABLE,
      { season: "Optional · June 1 – October 10", rows: [["Ice Explorer + Skywalk", "Invoiced separately"]] },
    ],
    inclusions: [...PRIVATE_INCLUDED.slice(0, 2), "Doorstep pickup and drop-off in Banff, Canmore or Lake Louise", ...PRIVATE_INCLUDED.slice(3)],
    exclusions: ["Ice Explorer + Skywalk tickets (optional, invoiced separately)", ...PRIVATE_EXCLUDED.filter((x) => !x.startsWith("Optional activity"))],
    goodToKnow: [
      "Reserved Ice Explorer and Skywalk times are fixed, so a longer stop elsewhere may shorten another.",
      "Child seats on request: send us each child's age, height and weight.",
      "The Parkway is colder than Banff: bring a warm layer.",
      WILDLIFE,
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
