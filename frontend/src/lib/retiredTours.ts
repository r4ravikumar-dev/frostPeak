// Tours no longer in the owner's product list (Google Doc, Pricing, 2026-11-05: "Align this list of
// products in backend"; "We should only have 3 shared tours") and tickets taken off sale
// (2026-10-28). The backend keeps them off sale (REMOVED_TOUR_SLUGS in
// backend/src/modules/tours/product-map.ts); their old frostpeaktours.com URLs send visitors, and search
// engines, to the closest single page we still offer (technical SEO recheck, 9 Nov 2026: a tour sent
// to a category page reads as a soft 404). The same redirects are saved in the SEO portal
// (BUILT_IN_REDIRECTS in backend/src/modules/seo/seo.redirects.ts), which the middleware applies
// first; this list is the fallback if the API can't be reached.
export const RETIRED_TOUR_REDIRECTS: Record<string, string> = {
  "shared-tours-heart-of-banff": "/group-tours/banff-lake-louise-moraine-lake",
  "shared-tours-banff-yoho": "/group-tours/banff-lake-louise-moraine-lake",
  "banff-yoho-custom-private-tour": "/private-tours/banff-lake-louise",
  "jasper-custom-private-tour": "/private-tours/icefields-parkway",
  // Owner, 25 Nov 2026: the winter tours are off the website again; both go to the shared Icefield tour.
  "winter-special": "/group-tours/columbia-icefield",
  "winter-signature-private-tour": "/group-tours/columbia-icefield",
  "open-top-touring-tickets": "/group-tours/banff-lake-louise-moraine-lake",
  "banff-upper-hot-springs-tickets": "/",
  // Owner, 2026-12-30: Vista Chase's own products, replaced by Frost Peak's Group 1 and Private 1.
  "banff-highlights-tour": "/group-tours/banff-lake-louise-moraine-lake",
  "banff-private-tour": "/private-tours/banff-lake-louise",
};

/**
 * The two lake-shuttle products (owner, 25 Nov 2026: remove these two pages; the /shuttles page and its
 * booking stay). They stay on sale, because /shuttles books their departures, but their own pages
 * send visitors to /shuttles and every link on the site points there instead.
 */
export const SHUTTLE_PRODUCT_PAGES: Record<string, string> = {
  // Owner, 25 Nov 2026: sunrise = departures 1-2, day shuttle = departures 3-7. Departures 2 and 3 run
  // all season (June to September), so their cards are always on /shuttles.
  "sunrise-shuttle-to-moraine-lake-and-lake-louise": "/shuttles#shuttle-departure-2",
  "full-day-at-lake-louise-and-moraine-lake": "/shuttles#shuttle-departure-3",
};
export const SHUTTLE_PRODUCT_SLUGS = Object.keys(SHUTTLE_PRODUCT_PAGES);
Object.assign(RETIRED_TOUR_REDIRECTS, SHUTTLE_PRODUCT_PAGES);

/** Where a tour's link goes: its own page, or its departure on /shuttles for the shuttle products. */
export const tourPagePath = (slug: string) => SHUTTLE_PRODUCT_PAGES[slug] ?? `/${slug}`;
