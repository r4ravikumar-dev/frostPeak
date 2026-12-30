// The places on the website where staff can put their own photos and videos (Admin → Photos &
// videos, owner 2026-12-30). Keys are the page's path without the leading slash ("home" for /).
// Keep in step with frontend/src/lib/siteMedia.ts, which reads them on each page.

export interface SitePlace {
  key: string;
  label: string;
  /** Tour pages also have a photo strip (GALLERY); every place has a top photo or video (COVER). */
  gallery: boolean;
}

export const SITE_PLACES: SitePlace[] = [
  { key: "home", label: "Home page: top photo or video", gallery: false },
  { key: "shared-tours", label: "Group tours page: top photo", gallery: false },
  { key: "private-tours", label: "Private tours page: top photo", gallery: false },
  { key: "shuttles", label: "Lake shuttles page: top photo", gallery: false },
  { key: "contact-us", label: "Contact page: top photo", gallery: false },
  { key: "group-tours/banff-lake-louise-moraine-lake", label: "Group Tour 1: Banff, Lake Louise & Moraine Lake", gallery: true },
  { key: "group-tours/yoho-emerald-lake", label: "Group Tour 2: Yoho & Emerald Lake", gallery: true },
  { key: "group-tours/columbia-icefield", label: "Group Tour 3: Icefields Parkway & Columbia Icefield", gallery: true },
  { key: "private-tours/banff-lake-louise", label: "Private Tour 1: Banff & Lake Louise", gallery: true },
  { key: "private-tours/yoho-national-park", label: "Private Tour 2: Yoho National Park", gallery: true },
  { key: "private-tours/icefields-parkway", label: "Private Tour 3: Icefields Parkway", gallery: true },
];

export const SITE_PLACE_KEYS = SITE_PLACES.map((p) => p.key);
export const placeAllowsGallery = (key: string) => SITE_PLACES.find((p) => p.key === key)?.gallery ?? false;
