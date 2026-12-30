// Admin → Photos & videos (owner, 2026-12-30). Staff (admin or operator) upload a photo or video for
// a place on the website; the pages read GET /api/site-media and show it.
//   GET    /api/site-media                     public: what each page shows
//   GET    /api/admin/site-media               staff: items + the places they can go
//   POST   /api/admin/site-media/upload?place=…&role=COVER|GALLERY&alt=…&fileName=…
//          body = the file itself (Content-Type image/* or video/*), up to 100 MB
//   PATCH  /api/admin/site-media/:id           { alt?, sortOrder?, role? }
//   DELETE /api/admin/site-media/:id
// The upload body is read raw (not base64 JSON), and only after the staff check, so a large body
// from anyone else is never buffered (mounted in app.ts after the cross-site check; the JSON parser skips these bodies).

import express, { Router, type NextFunction, type Request, type Response } from "express";
import cookieParser from "cookie-parser";
import type { UserRole } from "@/lib/auth/auth";
import { getAuthenticatedStaff } from "@/lib/auth/admin-guard";
import { rateLimitMiddleware } from "@/lib/security/rate-limit-middleware";
import { z } from "@/lib/security/validate";
import { SITE_PLACES } from "@/modules/site-media/places";
import { MAX_VIDEO_BYTES, SiteMediaError, adminSiteMedia, deleteSiteMedia, publicSiteMedia, saveSiteMedia, updateSiteMedia } from "@/modules/site-media/site-media";

const EDITORS: UserRole[] = ["ADMIN", "OPERATOR"];
type StaffRequest = Request & { staffId?: string };

function fail(res: Response, e: unknown, next: NextFunction) {
  if (e instanceof SiteMediaError) return res.status(e.status).json({ success: false, error: e.message });
  if (e instanceof z.ZodError) return res.status(400).json({ success: false, error: e.issues[0]?.message ?? "Check the details and try again." });
  return next(e);
}

async function requireEditor(req: Request, res: Response, next: NextFunction) {
  const staff = await getAuthenticatedStaff(req, EDITORS).catch(() => null);
  if (!staff) return res.status(403).json({ success: false, error: "Access denied. Admin or operator sign-in required." });
  (req as StaffRequest).staffId = staff.userId;
  next();
}

export const publicSiteMediaRoutes = Router();
publicSiteMediaRoutes.get("/", async (_req, res, next) => {
  try {
    res.setHeader("Cache-Control", "public, max-age=30");
    res.json({ success: true, items: await publicSiteMedia() });
  } catch (e) {
    next(e);
  }
});

/** The raw upload, mounted in app.ts at SITE_MEDIA_UPLOAD_PATH. */
export const SITE_MEDIA_UPLOAD_PATH = "/api/admin/site-media/upload";
const raw = express.raw({ type: () => true, limit: MAX_VIDEO_BYTES + 1024 * 1024 });
const uploadQuery = z.object({
  place: z.string().trim().min(1).max(120),
  role: z.enum(["COVER", "GALLERY"]).default("COVER"),
  alt: z.string().trim().max(300).default(""),
  fileName: z.string().trim().min(1).max(200).default("upload"),
});
export const siteMediaUpload = [
  cookieParser(),
  requireEditor,
  rateLimitMiddleware("site_media_upload", { maxRequests: 120, windowSeconds: 3600 }),
  (req: Request, res: Response, next: NextFunction) => {
    if (req.method !== "POST") return res.status(405).json({ success: false, error: "Use POST." });
    const type = String(req.headers["content-type"] ?? "");
    if (!/^(image|video)\//.test(type)) return res.status(400).json({ success: false, error: "Upload a photo or a video." });
    raw(req, res, (err?: unknown) => {
      if (err) {
        const tooBig = (err as { type?: string }).type === "entity.too.large";
        return res.status(tooBig ? 413 : 400).json({ success: false, error: tooBig ? "The file is larger than 100 MB." : "The upload didn't arrive in one piece. Try again." });
      }
      next();
    });
  },
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const q = uploadQuery.parse(req.query);
      const item = await saveSiteMedia(
        { buffer: req.body as Buffer, contentType: String(req.headers["content-type"]), fileName: q.fileName, place: q.place, role: q.role, alt: q.alt },
        (req as StaffRequest).staffId!,
      );
      res.status(201).json({ success: true, item });
    } catch (e) {
      fail(res, e, next);
    }
  },
];

export const adminSiteMediaRoutes = Router();
adminSiteMediaRoutes.use(requireEditor);

adminSiteMediaRoutes.get("/", async (_req, res, next) => {
  try {
    res.json({ success: true, places: SITE_PLACES, items: await adminSiteMedia() });
  } catch (e) {
    next(e);
  }
});

const patchBody = z
  .object({
    alt: z.string().max(300).optional(),
    sortOrder: z.number().int().min(0).max(10_000).optional(),
    role: z.enum(["COVER", "GALLERY"]).optional(),
  })
  .strict();

adminSiteMediaRoutes.patch("/:id", async (req, res, next) => {
  try {
    const item = await updateSiteMedia(String(req.params.id), patchBody.parse(req.body ?? {}), (req as StaffRequest).staffId!);
    res.json({ success: true, item });
  } catch (e) {
    fail(res, e, next);
  }
});

adminSiteMediaRoutes.delete("/:id", async (req, res, next) => {
  try {
    await deleteSiteMedia(String(req.params.id), (req as StaffRequest).staffId!);
    res.json({ success: true });
  } catch (e) {
    fail(res, e, next);
  }
});
