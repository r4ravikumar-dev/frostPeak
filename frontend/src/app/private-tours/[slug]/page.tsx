import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CustomTourPage } from "@/components/tours/CustomTourPage";
import { getTourBySlug } from "@/lib/api/catalog";
import { cachePublicData } from "@/lib/api/cachePolicy";
import { CUSTOM_TOURS, customTour, customTourPath, priceLine } from "@/lib/customTours";

// Frost Peak's own private tours (lib/customTours.ts), booked from their catalog tour's departures.
// Seats can be up to a minute old here; checkout (/book) reads them live.
export const revalidate = 60;
export const dynamicParams = false;

export function generateStaticParams() {
  return CUSTOM_TOURS.filter((t) => t.kind === "private").map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const tour = customTour("private", (await params).slug);
  if (!tour) return {};
  return {
    title: `${tour.title} | Frost Peak`,
    description: `${tour.tagline} ${tour.duration}. ${priceLine(tour)}.`,
    alternates: { canonical: customTourPath(tour) },
    openGraph: { title: tour.title, description: tour.tagline, images: [{ url: tour.hero.src, alt: tour.hero.alt }] },
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  cachePublicData();
  const tour = customTour("private", (await params).slug);
  if (!tour) notFound();
  const catalogTour = await getTourBySlug(tour.catalogSlug).catch(() => null);
  return <CustomTourPage tour={tour} departures={catalogTour?.departures ?? []} />;
}
