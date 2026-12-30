import type { Metadata } from "next";
import { withSeo } from "@/lib/seo/server";
import { TourCollectionLanding } from "@/components/tours/TourCollectionLanding";
import { getSiteMedia } from "@/lib/siteMedia";
import { PageSeoExtras } from "@/components/seo/PageSeoExtras";
import { cachePublicData } from "@/lib/api/cachePolicy";

// Rendered once and served from cache, refreshed in the background at most every minute, instead of
// on every request (fix recheck, 10 Nov 2026, N2/R2: 2.7-10 s responses and 5xx under a crawl).
// Seats and prices on this page can be up to a minute old; checkout (/book) always reads them live.
export const revalidate = 60;

const baseMetadata: Metadata = {
  title: "Group Tours in Banff & the Rockies | Frost Peak",
  description:
    "Three small-group day tours from Banff and Canmore: Banff, Lake Louise & Moraine Lake, Yoho & Emerald Lake, and the Icefields Parkway. Park admission included.",
  alternates: {
    canonical: "/shared-tours",
  },
};

export default async function SharedToursPage() {
  cachePublicData();
  const media = await getSiteMedia();
  return (
    <>
      <PageSeoExtras path="/shared-tours" />
      <TourCollectionLanding kind="group" media={media} />
    </>
  );
}

export function generateMetadata(): Promise<Metadata> {
  cachePublicData();
  return withSeo("/shared-tours", baseMetadata);
}
