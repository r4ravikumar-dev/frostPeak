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
  title: "Private Tours in Banff & the Canadian Rockies | Frost Peak",
  description:
    "Three private day tours from Banff and Canmore: Banff & Lake Louise, Yoho, and the Icefields Parkway. Your own vehicle and guide, doorstep pickup, one price per vehicle.",
  alternates: {
    canonical: "/private-tours",
  },
};

export default async function PrivateToursPage() {
  cachePublicData();
  const media = await getSiteMedia();
  return (
    <>
      <PageSeoExtras path="/private-tours" />
      <TourCollectionLanding kind="private" media={media} />
    </>
  );
}

export function generateMetadata(): Promise<Metadata> {
  cachePublicData();
  return withSeo("/private-tours", baseMetadata);
}
