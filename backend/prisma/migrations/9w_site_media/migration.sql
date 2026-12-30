-- Admin → Photos & videos (owner, 2026-12-30): photos and videos staff add to the website.
-- Additive only: one new table, nothing existing changes.
-- CreateTable
CREATE TABLE "SiteMedia" (
    "id" TEXT NOT NULL,
    "place" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'COVER',
    "kind" TEXT NOT NULL,
    "src" TEXT NOT NULL,
    "alt" TEXT NOT NULL DEFAULT '',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "bytes" INTEGER NOT NULL DEFAULT 0,
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SiteMedia_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SiteMedia_place_role_idx" ON "SiteMedia"("place", "role");
