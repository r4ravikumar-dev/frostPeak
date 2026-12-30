"use client";

// Itinerary and stops for a Frost Peak tour page (CustomTourPage). Tours with a winter route show a
// Summer / Winter switch above both, so guests read one season's day at a time.

import { useState } from "react";
import Image from "next/image";
import { Snowflake, Sun } from "lucide-react";
import type { CustomTour, CustomTourStop } from "@/lib/customTours";

type Season = "summer" | "winter";

function Stops({ stops, season }: { stops: CustomTourStop[]; season: Season }) {
  return (
    <ul className="mt-6 grid gap-5 sm:grid-cols-2">
      {stops.map((s) => (
        <li key={s.name} className="flex flex-col border border-obsidian-900/10 bg-white">
          <div className="relative aspect-[3/2] overflow-hidden bg-[#e9e4dc]">
            {s.image ? (
              <Image src={s.image} alt={s.name} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 380px" className="object-cover" />
            ) : (
              <span className="absolute inset-0 flex items-center justify-center font-serif text-2xl font-light text-obsidian-900/35">{s.name}</span>
            )}
          </div>
          <div className="flex-1 p-5">
            <p className="flex flex-wrap items-center gap-2 font-serif text-xl font-light">
              {s.name}
              {s.summerOnly && season === "summer" && (
                <span className="inline-flex items-center gap-1 border border-obsidian-900/15 px-1.5 py-0.5 font-sans text-[10px] uppercase tracking-[0.16em] text-obsidian-900/60">
                  <Sun className="h-3 w-3" aria-hidden="true" />
                  Summer
                </span>
              )}
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-obsidian-900/70">{s.text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function SeasonItinerary({ tour }: { tour: CustomTour }) {
  const [season, setSeason] = useState<Season>("summer");
  const winter = season === "winter" && tour.winter ? tour.winter : null;
  const steps = winter ? winter.steps : tour.steps;
  const stops = winter ? winter.stops : tour.stops;

  return (
    <>
      <section aria-labelledby="itinerary">
        <p className="text-[11px] uppercase tracking-[0.3em] text-obsidian-900/60">{tour.kind === "private" ? "Suggested itinerary" : "Itinerary"}</p>
        <h2 id="itinerary" className="gs-h2 mt-3">Your day</h2>
        {tour.winter && (
          <div role="tablist" aria-label="Season" className="mt-6 inline-flex border border-obsidian-900/15 bg-white p-1">
            {(
              [
                ["summer", tour.summerHeading ?? "Summer", Sun],
                ["winter", tour.winter.heading, Snowflake],
              ] as const
            ).map(([key, label, Icon]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={season === key}
                onClick={() => setSeason(key)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 text-left text-xs leading-snug transition-colors sm:text-sm ${season === key ? "bg-obsidian-900 text-white" : "text-obsidian-900/70 hover:text-obsidian-900"}`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>
        )}
        {winter && <p className="mt-5 border-l-2 border-summit-700 bg-white px-5 py-4 text-sm leading-relaxed text-obsidian-900/80">{winter.note}</p>}
        <ol className="mt-6 border-l border-obsidian-900/15">
          {steps.map((s, i) => (
            <li key={`${s.time}-${i}`} className="relative pb-7 pl-7 last:pb-0">
              <span className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full border border-obsidian-900 bg-[#f7f4ef]" aria-hidden="true" />
              <p className="text-[11px] uppercase tracking-[0.22em] text-summit-700">{s.time}</p>
              <p className="mt-1 text-base leading-relaxed text-obsidian-900/85">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="stops">
        <p className="text-[11px] uppercase tracking-[0.3em] text-obsidian-900/60">Places you&rsquo;ll see{tour.winter ? (winter ? " · winter" : " · summer") : ""}</p>
        <h2 id="stops" className="gs-h2 mt-3">Stops</h2>
        <Stops stops={stops} season={season} />
      </section>
    </>
  );
}
