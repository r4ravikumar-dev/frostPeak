// Photos and videos staff add to the website (Admin → Photos & videos, owner 2026-12-30).
// Photos are decoded and re-encoded by sharp (only real raster images get through, metadata is
// stripped), resized to at most 2400px wide and saved as WebP. Videos are checked by their first
// bytes (MP4/MOV or WebM) and saved as they are. Files go under media/uploads/site/<yyyy-mm>/ and
// are served by the /media static route; deleting an item removes its file. Every change is audited.

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import prisma from "@/lib/db/prisma";
import { MEDIA_DIR } from "@/modules/media/media.repository";
import { SITE_PLACE_KEYS, placeAllowsGallery } from "@/modules/site-media/places";

export const MAX_IMAGE_BYTES = 15 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 100 * 1024 * 1024;
const MAX_WIDTH = 2400;
const UPLOAD_DIR = "uploads/site";
const IMAGE_FORMATS = new Set(["jpeg", "png", "webp", "gif", "avif", "tiff", "heif"]);

export class SiteMediaError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export type SiteMediaRole = "COVER" | "GALLERY";

const PUBLIC_SELECT = { id: true, place: true, role: true, kind: true, src: true, alt: true, sortOrder: true } as const;

function baseName(fileName: string) {
  const stem = path.basename(fileName).replace(/\.[^.]+$/, "");
  return (
    stem
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 50) || "media"
  );
}

/** "mp4" for MP4/MOV (an ISO media "ftyp" box), "webm" for WebM/Matroska, else null. */
export function videoType(buf: Buffer): "mp4" | "webm" | null {
  if (buf.length >= 12 && buf.toString("latin1", 4, 8) === "ftyp") return "mp4";
  if (buf.length >= 4 && buf.readUInt32BE(0) === 0x1a45dfa3) return "webm";
  return null;
}

export function checkPlace(place: string, role: SiteMediaRole) {
  if (!SITE_PLACE_KEYS.includes(place)) throw new SiteMediaError(400, "Choose where on the website this goes.");
  if (role === "GALLERY" && !placeAllowsGallery(place)) throw new SiteMediaError(400, "Only tour pages have a photo strip. Use it as the top photo instead.");
}

/** Everything on the website, for the pages (public). */
export async function publicSiteMedia() {
  return prisma.siteMedia.findMany({ select: PUBLIC_SELECT, orderBy: [{ place: "asc" }, { role: "asc" }, { sortOrder: "asc" }, { createdAt: "desc" }] });
}

/** Everything, with who added it and when, for Admin → Photos & videos. */
export async function adminSiteMedia() {
  return prisma.siteMedia.findMany({ orderBy: [{ place: "asc" }, { role: "asc" }, { sortOrder: "asc" }, { createdAt: "desc" }] });
}

export async function saveSiteMedia(
  input: { buffer: Buffer; contentType: string; fileName: string; place: string; role: SiteMediaRole; alt: string },
  userId: string,
) {
  checkPlace(input.place, input.role);
  const buf = input.buffer;
  if (!buf || buf.length === 0) throw new SiteMediaError(400, "The file is empty.");
  // Tour photo strips can hold short videos too.
  const isVideo = input.contentType.startsWith("video/");

  const month = new Date().toISOString().slice(0, 7);
  const dir = path.join(MEDIA_DIR, UPLOAD_DIR, month);
  const stem = `${baseName(input.fileName)}-${crypto.randomBytes(4).toString("hex")}`;
  let data: Buffer;
  let ext: string;
  let kind: "IMAGE" | "VIDEO";

  if (isVideo) {
    if (buf.length > MAX_VIDEO_BYTES) throw new SiteMediaError(413, "The video is larger than 100 MB. Export a shorter or smaller copy and try again.");
    const type = videoType(buf);
    if (!type) throw new SiteMediaError(400, "Use an MP4, MOV or WebM video.");
    data = buf;
    ext = type;
    kind = "VIDEO";
  } else {
    if (buf.length > MAX_IMAGE_BYTES) throw new SiteMediaError(413, "The photo is larger than 15 MB. Export a smaller copy and try again.");
    let meta: Awaited<ReturnType<ReturnType<typeof sharp>["metadata"]>>;
    try {
      meta = await sharp(buf, { failOn: "error" }).metadata();
    } catch {
      throw new SiteMediaError(400, "That file isn't a photo the site can use (JPEG, PNG, WebP, HEIC or AVIF).");
    }
    if (!meta.format || !IMAGE_FORMATS.has(meta.format)) throw new SiteMediaError(400, "Use a JPEG, PNG, WebP, HEIC or AVIF photo.");
    if (!meta.width || !meta.height || meta.width < 600 || meta.height < 400) throw new SiteMediaError(400, "The photo is too small: use at least 1200 px wide so it stays sharp.");
    data = await sharp(buf, { animated: false }).rotate().resize({ width: MAX_WIDTH, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
    ext = "webp";
    kind = "IMAGE";
  }

  await fs.promises.mkdir(dir, { recursive: true });
  const name = `${stem}.${ext}`;
  await fs.promises.writeFile(path.join(dir, name), data, { flag: "wx" });
  const src = `/media/${UPLOAD_DIR}/${month}/${name}`;

  // New gallery items go to the end of the strip; a new cover simply wins (newest first).
  const last = await prisma.siteMedia.findFirst({ where: { place: input.place, role: input.role }, orderBy: { sortOrder: "desc" }, select: { sortOrder: true } });
  const item = await prisma.siteMedia.create({
    data: {
      place: input.place,
      role: input.role,
      kind,
      src,
      alt: input.alt.trim().slice(0, 300),
      sortOrder: input.role === "GALLERY" ? (last?.sortOrder ?? -1) + 1 : 0,
      bytes: data.length,
      createdById: userId,
    },
  });
  await prisma.auditLog.create({
    data: { userId, action: "SITE_MEDIA_ADDED", entityType: "SiteMedia", entityId: item.id, details: { place: item.place, role: item.role, kind, src, bytes: data.length, originalBytes: buf.length } },
  });
  return item;
}

export async function updateSiteMedia(id: string, input: { alt?: string; sortOrder?: number; role?: SiteMediaRole }, userId: string) {
  const item = await prisma.siteMedia.findUnique({ where: { id } });
  if (!item) throw new SiteMediaError(404, "That photo or video is no longer there.");
  if (input.role) checkPlace(item.place, input.role);
  const updated = await prisma.siteMedia.update({
    where: { id },
    data: {
      ...(input.alt !== undefined ? { alt: input.alt.trim().slice(0, 300) } : {}),
      ...(input.sortOrder !== undefined ? { sortOrder: input.sortOrder } : {}),
      ...(input.role ? { role: input.role } : {}),
    },
  });
  await prisma.auditLog.create({ data: { userId, action: "SITE_MEDIA_UPDATED", entityType: "SiteMedia", entityId: id, details: input as object } });
  return updated;
}

export async function deleteSiteMedia(id: string, userId: string) {
  const item = await prisma.siteMedia.findUnique({ where: { id } });
  if (!item) throw new SiteMediaError(404, "That photo or video is no longer there.");
  await prisma.siteMedia.delete({ where: { id } });
  // Only files this feature wrote are removed (never the site's own library).
  if (item.src.startsWith(`/media/${UPLOAD_DIR}/`)) {
    const file = path.resolve(MEDIA_DIR, item.src.replace(/^\/media\//, ""));
    if (file.startsWith(path.resolve(MEDIA_DIR, UPLOAD_DIR) + path.sep)) await fs.promises.unlink(file).catch(() => undefined);
  }
  await prisma.auditLog.create({ data: { userId, action: "SITE_MEDIA_REMOVED", entityType: "SiteMedia", entityId: id, details: { place: item.place, role: item.role, src: item.src } } });
}
