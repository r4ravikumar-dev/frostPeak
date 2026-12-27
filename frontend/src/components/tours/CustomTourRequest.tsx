"use client";

// Booking box for Frost Peak's custom tours (lib/customTours.ts): no live departures, so the guest
// picks a date, guests and (private tours) the stops they care about, and the request opens the
// contact form prefilled. The team confirms availability and the price by email.

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CalendarDays, Users } from "lucide-react";
import type { CustomTour } from "@/lib/customTours";
import { cad } from "@/lib/customTours";

const field =
  "h-12 w-full rounded-none border border-obsidian-900/15 bg-white px-3.5 text-base text-obsidian-900 focus:border-obsidian-900 focus:outline-none";

export function CustomTourRequest({ tour, today }: { tour: CustomTour; today: string }) {
  const router = useRouter();
  const [date, setDate] = useState("");
  const [guests, setGuests] = useState(2);
  const [stops, setStops] = useState<string[]>(tour.kind === "private" ? tour.stops.map((s) => s.name) : []);
  const maxGuests = tour.kind === "private" ? 14 : 12;

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const q = new URLSearchParams({ experience: tour.slug, guests: String(guests) });
    if (date) q.set("date", date);
    if (tour.kind === "private" && stops.length) q.set("stops", stops.join("|"));
    router.push(`/contact-us?${q.toString()}#enquiry`);
  };

  return (
    <form onSubmit={send} className="border border-obsidian-900/10 bg-white p-6 sm:p-8" aria-label={`Request ${tour.title}`}>
      <p className="text-[11px] uppercase tracking-[0.24em] text-obsidian-900/60">{tour.kind === "private" ? "Private tour" : "Group tour"}</p>
      {tour.price?.kind === "per-person" && (
        <div className="mt-3">
          <p className="font-serif text-3xl font-light text-obsidian-900">
            {cad(tour.price.adult)} <span className="text-base text-obsidian-900/60">per adult</span>
          </p>
          <p className="mt-1 text-sm text-obsidian-900/65">
            Youth (6–15) {cad(tour.price.youth)} · Infant (0–5) {cad(tour.price.infant)} · taxes included
          </p>
        </div>
      )}
      {tour.price?.kind === "per-vehicle" && (
        <div className="mt-3">
          <p className="font-serif text-3xl font-light text-obsidian-900">
            {cad(tour.price.summer)} <span className="text-base text-obsidian-900/60">per vehicle</span>
          </p>
          <p className="mt-1 text-sm text-obsidian-900/65">
            Summer (June 1 – October 10) · {cad(tour.price.winter)} in winter · up to 14 guests, taxes included
          </p>
        </div>
      )}
      {!tour.price && <p className="mt-3 font-serif text-3xl font-light text-obsidian-900">Price on request</p>}

      <div className="mt-6 space-y-4">
        <label className="block">
          <span className="mb-1.5 flex items-center gap-1.5 text-sm text-obsidian-900/70">
            <CalendarDays className="h-4 w-4" aria-hidden="true" />
            Preferred date
          </span>
          <input type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} className={field} />
        </label>
        <label className="block">
          <span className="mb-1.5 flex items-center gap-1.5 text-sm text-obsidian-900/70">
            <Users className="h-4 w-4" aria-hidden="true" />
            Guests
          </span>
          <select value={guests} onChange={(e) => setGuests(Number(e.target.value))} className={field}>
            {Array.from({ length: maxGuests }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? "guest" : "guests"}
              </option>
            ))}
          </select>
        </label>

        {tour.kind === "private" && (
          <fieldset>
            <legend className="mb-2 text-sm text-obsidian-900/70">Your itinerary: keep the stops you want</legend>
            <ul className="space-y-1.5">
              {tour.stops.map((s) => {
                const on = stops.includes(s.name);
                return (
                  <li key={s.name}>
                    <label className="flex cursor-pointer items-center gap-2.5 text-sm text-obsidian-900">
                      <input
                        type="checkbox"
                        checked={on}
                        onChange={() => setStops(on ? stops.filter((x) => x !== s.name) : [...stops, s.name])}
                        className="h-4 w-4 accent-obsidian-900"
                      />
                      {s.name}
                    </label>
                  </li>
                );
              })}
            </ul>
          </fieldset>
        )}
      </div>

      <button
        type="submit"
        className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 bg-obsidian-900 px-5 text-xs uppercase tracking-[0.22em] text-white transition-colors hover:bg-obsidian-800"
      >
        {tour.kind === "private" ? "Request this private tour" : "Request to book"}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>
      <p className="mt-3 text-center text-xs text-obsidian-900/60">No payment now. We confirm availability by email, usually within a day.</p>
    </form>
  );
}
