import { unstable_rethrow } from "next/navigation";
import { apiGetOrNull } from "@/lib/api/server";

// Photos and videos staff add in Admin → Photos & videos (owner, 2026-12-30). Each page asks for
// its place (the page's path without the leading slash, "home" for /): the newest COVER replaces the
// page's top photo, and a tour page's GALLERY items join its photo strip. Places are listed in
// backend/src/modules/site-media/places.ts. If the API can't be reached, pages keep their own photos.

export interface SiteMediaItem {
  id: string;
  place: string;
  role: "COVER" | "GALLERY";
  kind: "IMAGE" | "VIDEO";
  src: string;
  alt: string;
  sortOrder: number;
}

export async function getSiteMedia(): Promise<SiteMediaItem[]> {
  try {
    const data = await apiGetOrNull<{ items: SiteMediaItem[] }>("/api/site-media");
    return data?.items ?? [];
  } catch (e) {
    unstable_rethrow(e);
    return [];
  }
}

/** The place's top photo or video (the newest cover; the API lists newest first). */
export const coverFor = (items: SiteMediaItem[], place: string) => items.find((i) => i.place === place && i.role === "COVER") ?? null;

/** The place's photo strip, in the order staff set. */
export const galleryFor = (items: SiteMediaItem[], place: string) =>
  items.filter((i) => i.place === place && i.role === "GALLERY").sort((a, b) => a.sortOrder - b.sortOrder);
