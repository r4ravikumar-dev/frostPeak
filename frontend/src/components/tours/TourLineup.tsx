import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { TOUR_LINEUP, type CustomTourKind } from "@/lib/customTours";

/** The three group or three private tours as large photo cards (Shared / Private tours pages). */
export function TourLineup({ kind }: { kind: CustomTourKind }) {
  const items = TOUR_LINEUP.filter((t) => t.kind === kind);
  return (
    <section aria-labelledby={`lineup-${kind}`} className="bg-white text-obsidian-900">
      <div className="mx-auto max-w-7xl px-page py-16 sm:py-24">
        <p className="text-[11px] uppercase tracking-[0.3em] text-obsidian-900/60">{kind === "group" ? "Group tours" : "Private tours"}</p>
        <h2 id={`lineup-${kind}`} className="mt-3 font-serif text-[clamp(2rem,4vw,3rem)] font-light leading-tight">
          {kind === "group" ? "Three days out with a small group" : "Three private days, shaped around you"}
        </h2>
        <ul className="mt-10 grid gap-8 md:grid-cols-3">
          {items.map((t) => (
            <li key={t.href}>
              <Link href={t.href} className="group block">
                <div className="relative aspect-[3/2] overflow-hidden bg-obsidian-950">
                  <Image src={t.image} alt={t.title} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                </div>
                <p className="mt-5 text-[11px] uppercase tracking-[0.24em] text-obsidian-900/60">{t.label}</p>
                <p className="mt-1.5 font-serif text-2xl font-light leading-snug">{t.title}</p>
                <p className="mt-1.5 text-sm text-obsidian-900/65">{t.line}</p>
                <span className="mt-4 inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] underline decoration-obsidian-900/30 underline-offset-[6px] group-hover:decoration-obsidian-900">
                  View tour
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
