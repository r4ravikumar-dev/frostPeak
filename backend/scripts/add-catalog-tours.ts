// Adds catalog products (prisma/catalog/products.json + extra-products.json) that the database
// doesn't have yet, as new tours, without touching anything else. The full seed would wipe users
// and bookings, so new products reach a live database this way. Shows what it would add first;
// writes only with --apply. Then run scripts/seed-departures.ts to give the new tours dates.
//
// First used for Frost Peak's own group and private tours (owner, 2026-12-29).
//
//   DATABASE_URL=… npx tsx scripts/add-catalog-tours.ts            preview
//   DATABASE_URL=… npx tsx scripts/add-catalog-tours.ts --apply    write

import prisma from "../src/lib/db/prisma";
import { REMOVED_TOUR_SLUGS } from "../src/modules/tours/product-map";
// eslint-disable-next-line @typescript-eslint/no-require-imports
const catalog = require("../prisma/catalog/load-catalog.js");

async function main() {
  const apply = process.argv.includes("--apply");
  const existing = new Set((await prisma.tour.findMany({ select: { slug: true } })).map((t) => t.slug));
  const missing = (catalog.products as { slug: string; title: string }[]).filter(
    (p) => !existing.has(p.slug) && !REMOVED_TOUR_SLUGS.includes(p.slug),
  );
  if (missing.length === 0) return console.log("Every catalog product is already in the database.");

  const destinationIds = Object.fromEntries(
    (await prisma.destination.findMany({ select: { id: true, slug: true } })).map((d) => [d.slug, d.id]),
  );
  const last = await prisma.tour.aggregate({ _max: { sortOrder: true } });
  let sortOrder = (last._max.sortOrder ?? 0) + 1;

  for (const product of missing) {
    const data = catalog.toTourData(product, sortOrder++, destinationIds);
    if (!data.destinationId) throw new Error(`${product.slug}: destination is not in the database`);
    console.log(`${apply ? "Adding" : "Would add"} ${product.slug} (${product.title})`);
    if (apply) await prisma.tour.create({ data });
  }
  if (!apply) console.log("\nPreview only. Run again with --apply to write.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
