// Public pages built in code (frontend/src/app). Pages that now redirect home (next.config.mjs,
// 2026-12-29/30: Vista Chase pages removed from Frost Peak) stay listed for the SEO portal but are
// not indexable. The SEO dashboard creates one SeoPage row for each
// on "Sync pages", and the sitemap lists the indexable ones. Tour and destination pages come from
// the database instead. Keep this list in step with frontend/src/app when a public page is added.

import type { SeoConversionGoal, SeoPageType } from "@prisma/client";

export interface StaticRoute {
  path: string;
  label: string;
  pageType: SeoPageType;
  /** Key pages: switching them to noindex needs an explicit confirmation. */
  important?: boolean;
  /** false = never in the sitemap (sign-in, checkout, redirects, search results). */
  indexable: boolean;
  conversionGoal?: SeoConversionGoal;
  sitemapPriority?: number;
}

export const STATIC_ROUTES: StaticRoute[] = [
  { path: "/", label: "Home", pageType: "HOME", important: true, indexable: true, conversionGoal: "BOOKING", sitemapPriority: 1 },
  { path: "/private-tours", label: "Private tours", pageType: "LANDING", important: true, indexable: true, conversionGoal: "BOOKING", sitemapPriority: 0.9 },
  { path: "/shared-tours", label: "Shared tours", pageType: "LANDING", important: true, indexable: true, conversionGoal: "BOOKING", sitemapPriority: 0.9 },
  { path: "/shuttles", label: "Moraine Lake & Lake Louise shuttles", pageType: "LANDING", important: true, indexable: true, conversionGoal: "BOOKING", sitemapPriority: 0.9 },
  { path: "/two-day-rockies-explorer", label: "Two-Day Rockies Explorer", pageType: "LANDING", indexable: false, conversionGoal: "BOOKING" },
  { path: "/three-day-rockies-discovery", label: "Three-Day Rockies Discovery", pageType: "LANDING", indexable: false, conversionGoal: "ENQUIRY" },
  // Kept noindex, follow in its code (fix recheck, 10 Nov 2026, R3); listed so the SEO portal can edit its metadata.
  { path: "/two-day-rockies-explorer/private", label: "Private Two-Day Rockies Explorer", pageType: "LANDING", indexable: false, conversionGoal: "BOOKING" },
  { path: "/four-day-rockies-and-jasper", label: "Four-Day Rockies & Jasper", pageType: "LANDING", indexable: false, conversionGoal: "ENQUIRY" },
  { path: "/banff-activity-tickets", label: "Banff activity tickets", pageType: "LANDING", indexable: false, conversionGoal: "ENQUIRY" },
  { path: "/destinations", label: "Destinations", pageType: "LANDING", indexable: false },
  { path: "/about-us", label: "About us", pageType: "STATIC", indexable: false },
  // Frost Peak's own tour pages (frontend lib/customTours.ts, 2026-12-30). The catalog slugs behind them
  // redirect here, so the sitemap lists these instead of the tour rows.
  { path: "/group-tours/banff-lake-louise-moraine-lake", label: "Group tour: Banff, Lake Louise & Moraine Lake", pageType: "LANDING", indexable: true, conversionGoal: "BOOKING", sitemapPriority: 0.8 },
  { path: "/group-tours/yoho-emerald-lake", label: "Group tour: Yoho & Emerald Lake", pageType: "LANDING", indexable: true, conversionGoal: "BOOKING", sitemapPriority: 0.8 },
  { path: "/group-tours/columbia-icefield", label: "Group tour: Icefields Parkway & Columbia Icefield", pageType: "LANDING", indexable: true, conversionGoal: "BOOKING", sitemapPriority: 0.8 },
  { path: "/private-tours/banff-lake-louise", label: "Private tour: Banff & Lake Louise", pageType: "LANDING", indexable: true, conversionGoal: "BOOKING", sitemapPriority: 0.8 },
  { path: "/private-tours/yoho-national-park", label: "Private tour: Yoho National Park", pageType: "LANDING", indexable: true, conversionGoal: "BOOKING", sitemapPriority: 0.8 },
  { path: "/private-tours/icefields-parkway", label: "Private tour: Icefields Parkway", pageType: "LANDING", indexable: true, conversionGoal: "BOOKING", sitemapPriority: 0.8 },
  { path: "/contact-us", label: "Contact us", pageType: "STATIC", indexable: true, conversionGoal: "ENQUIRY", sitemapPriority: 0.5 },
  { path: "/customise-your-itinerary", label: "Customize your itinerary", pageType: "STATIC", indexable: false, conversionGoal: "ENQUIRY" },
  { path: "/faq", label: "FAQ", pageType: "STATIC", indexable: false },
  { path: "/guides", label: "Travel guides", pageType: "LANDING", indexable: false },
  { path: "/blog", label: "Blog", pageType: "LANDING", indexable: false },
  { path: "/gallery", label: "Gallery", pageType: "STATIC", indexable: false },
  { path: "/pickup-finder", label: "Pickup finder", pageType: "STATIC", indexable: false },
  // A chat tool with little text of its own: noindex, follow and out of the sitemap (fix recheck, 10 Nov 2026, N11).
  { path: "/concierge", label: "Concierge", pageType: "STATIC", indexable: false },
  // /partners redirects here since 9 Nov 2026 (BUILT_IN_REDIRECTS).
  { path: "/affiliates", label: "Affiliate & partner program", pageType: "STATIC", indexable: false },
  // Migration doc, 9 Nov 2026: the partner portal's landing page is indexable and in the sitemap.
  { path: "/affiliate", label: "Affiliate portal", pageType: "STATIC", indexable: false },
  { path: "/privacy-policy-frost-peak", label: "Cancellation policy", pageType: "LEGAL", indexable: true, sitemapPriority: 0.2 },
  { path: "/privacy-policy", label: "Privacy policy", pageType: "LEGAL", indexable: true, sitemapPriority: 0.2 },
  { path: "/terms-and-conditions", label: "Terms and conditions", pageType: "LEGAL", indexable: true, sitemapPriority: 0.2 },
];

/** Public paths that are never listed or indexed (they exist, but have no search value). */
export const NON_INDEXABLE_PATHS = [
  "/book",
  "/search",
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/partners/login",
  "/partners/dashboard",
  "/cancellation-policy", // redirects to /privacy-policy-frost-peak (the Webflow URL)
  "/seo", // SEO workspace (staff only)
  "/seo/login",
];

/** Prefix of CMS-managed editorial pages (frontend/src/app/guides/[slug]). */
export const GUIDE_PREFIX = "/guides/";

/** Blog posts keep the Webflow address /blog-post/<slug> (frontend/src/app/blog-post/[slug]). */
export const BLOG_PREFIX = "/blog-post/";

/** Every prefix a CMS page can live under. */
export const CMS_PREFIXES = [GUIDE_PREFIX, BLOG_PREFIX] as const;
export type CmsPrefix = (typeof CMS_PREFIXES)[number];

/** The CMS prefix of a path ("/guides/" or "/blog-post/"), else null. */
export const cmsPrefixOf = (path: string): CmsPrefix | null => CMS_PREFIXES.find((p) => path.startsWith(p)) ?? null;
