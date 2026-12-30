// Admin → Photos & videos (owner, 2026-12-30): staff upload a photo or video for a place on the
// website, the public list shows it, and only admins and operators can change anything.

import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import sharp from "sharp";
import prisma from "@/lib/db/prisma";
import { createApp } from "@/app";
import { signToken, hashPassword, type UserRole } from "@/lib/auth/auth";
import { MEDIA_DIR } from "@/modules/media/media.repository";
import { videoType } from "@/modules/site-media/site-media";

const app = createApp();
const ORIGIN = "http://localhost:3000";
const cookies: Partial<Record<UserRole, string>> = {};
const made: string[] = [];

async function photo(width = 1400, height = 900) {
  return sharp({ create: { width, height, channels: 3, background: { r: 40, g: 90, b: 140 } } }).jpeg().toBuffer();
}
// The smallest thing that starts like an MP4: a 'ftyp' box.
const MP4 = Buffer.concat([Buffer.from([0, 0, 0, 0x18]), Buffer.from("ftypisom"), Buffer.alloc(64, 1)]);

function upload(role: UserRole | null, body: Buffer, type: string, query: Record<string, string>) {
  const r = request(app).post("/api/admin/site-media/upload").query(query).set("Origin", ORIGIN).set("Content-Type", type);
  if (role) r.set("Cookie", cookies[role]!);
  return r.send(body);
}

beforeAll(async () => {
  const hash = await hashPassword("ValidPassword123!");
  for (const role of ["ADMIN", "OPERATOR", "DISPATCHER", "CUSTOMER"] as UserRole[]) {
    const u = await prisma.user.create({ data: { email: `media-${role.toLowerCase()}-${Date.now()}@example.com`, passwordHash: hash, name: role, role } });
    cookies[role] = `vc_token=${signToken({ userId: u.id, email: u.email, role, name: u.name })}`;
  }
});

afterAll(async () => {
  for (const src of made) await fs.promises.unlink(path.join(MEDIA_DIR, src.replace(/^\/media\//, ""))).catch(() => undefined);
});

describe("site media", () => {
  it("recognises MP4 and WebM by their first bytes", () => {
    expect(videoType(MP4)).toBe("mp4");
    expect(videoType(Buffer.from([0x1a, 0x45, 0xdf, 0xa3, 1, 2]))).toBe("webm");
    expect(videoType(Buffer.from("not a video at all"))).toBeNull();
  });

  it("refuses uploads from anyone but admins and operators", async () => {
    const img = await photo();
    expect((await upload(null, img, "image/jpeg", { place: "home" })).status).toBe(403);
    expect((await upload("CUSTOMER", img, "image/jpeg", { place: "home" })).status).toBe(403);
    expect((await upload("DISPATCHER", img, "image/jpeg", { place: "home" })).status).toBe(403);
  });

  it("saves a photo as WebP, lists it publicly and removes it with its file", async () => {
    const res = await upload("ADMIN", await photo(), "image/jpeg", { place: "group-tours/columbia-icefield", role: "COVER", alt: "Athabasca Glacier", fileName: "Glacier Day.JPG" });
    expect(res.status).toBe(201);
    const item = res.body.item;
    made.push(item.src);
    expect(item).toMatchObject({ place: "group-tours/columbia-icefield", role: "COVER", kind: "IMAGE", alt: "Athabasca Glacier" });
    expect(item.src).toMatch(/^\/media\/uploads\/site\/\d{4}-\d{2}\/glacier-day-[0-9a-f]{8}\.webp$/);
    const file = path.join(MEDIA_DIR, item.src.replace(/^\/media\//, ""));
    expect((await sharp(file).metadata()).format).toBe("webp");

    const list = await request(app).get("/api/site-media");
    expect(list.status).toBe(200);
    expect(list.body.items.some((i: { id: string }) => i.id === item.id)).toBe(true);

    const del = await request(app).delete(`/api/admin/site-media/${item.id}`).set("Cookie", cookies.OPERATOR!).set("Origin", ORIGIN);
    expect(del.status).toBe(200);
    expect(fs.existsSync(file)).toBe(false);
    expect((await request(app).get("/api/site-media")).body.items.some((i: { id: string }) => i.id === item.id)).toBe(false);
  });

  it("saves a video for a tour's photo strip and keeps the strip in order", async () => {
    const a = await upload("OPERATOR", MP4, "video/mp4", { place: "private-tours/yoho-national-park", role: "GALLERY", fileName: "clip.mp4" });
    const b = await upload("OPERATOR", await photo(), "image/png", { place: "private-tours/yoho-national-park", role: "GALLERY" });
    expect(a.status).toBe(201);
    expect(b.status).toBe(201);
    made.push(a.body.item.src, b.body.item.src);
    expect(a.body.item).toMatchObject({ kind: "VIDEO", role: "GALLERY" });
    expect(a.body.item.src).toMatch(/\.mp4$/);
    expect(b.body.item.sortOrder).toBe(a.body.item.sortOrder + 1);

    const moved = await request(app).patch(`/api/admin/site-media/${b.body.item.id}`).set("Cookie", cookies.ADMIN!).set("Origin", ORIGIN).send({ sortOrder: 0, alt: "Emerald Lake" });
    expect(moved.status).toBe(200);
    expect(moved.body.item).toMatchObject({ sortOrder: 0, alt: "Emerald Lake" });
  });

  it("refuses unknown places, a photo strip outside tour pages, fake videos and tiny photos", async () => {
    expect((await upload("ADMIN", await photo(), "image/jpeg", { place: "somewhere-else" })).status).toBe(400);
    expect((await upload("ADMIN", await photo(), "image/jpeg", { place: "home", role: "GALLERY" })).status).toBe(400);
    expect((await upload("ADMIN", Buffer.from("this is not a video"), "video/mp4", { place: "home" })).status).toBe(400);
    expect((await upload("ADMIN", await photo(300, 200), "image/jpeg", { place: "home" })).status).toBe(400);
    expect((await upload("ADMIN", Buffer.from("text"), "text/plain", { place: "home" })).status).toBe(400);
  });

  it("lists the places for the admin screen", async () => {
    const res = await request(app).get("/api/admin/site-media").set("Cookie", cookies.ADMIN!);
    expect(res.status).toBe(200);
    expect(res.body.places.map((p: { key: string }) => p.key)).toContain("home");
    expect(res.body.places.filter((p: { gallery: boolean }) => p.gallery)).toHaveLength(6);
  });
});
