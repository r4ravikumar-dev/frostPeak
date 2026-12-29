"use client";

// Booking box for Frost Peak's own group and private tours (lib/customTours.ts) once their catalog
// tour has departures: the guest picks a date on the calendar and the party, and "Book now" opens
// checkout (/book) for that departure, the same as the other tour pages. Group tours price each
// guest by age; private tours price the vehicle. A request link stays underneath for anything the
// calendar can't do (another time, a bigger group).

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus } from "lucide-react";
import { DepartureCalendar } from "@/components/booking/DepartureCalendar";
import type { DepartureAvailability } from "@/lib/api/types";
import type { CustomTour } from "@/lib/customTours";

const money = (n: number) => "CAD $" + Math.round(n).toLocaleString("en-CA");

function Counter({ label, note, value, min, max, onChange }: { label: string; note: string; value: number; min: number; max: number; onChange: (n: number) => void }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5">
      <div>
        <p className="text-sm text-obsidian-900">{label}</p>
        <p className="text-xs text-obsidian-900/55">{note}</p>
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label={`Fewer ${label.toLowerCase()}`}
          disabled={value <= min}
          onClick={() => onChange(value - 1)}
          className="inline-flex h-9 w-9 items-center justify-center border border-obsidian-900/20 text-obsidian-900 disabled:opacity-30"
        >
          <Minus className="h-4 w-4" aria-hidden="true" />
        </button>
        <span className="w-5 text-center text-base tabular-nums text-obsidian-900" aria-live="polite">{value}</span>
        <button
          type="button"
          aria-label={`More ${label.toLowerCase()}`}
          disabled={value >= max}
          onClick={() => onChange(value + 1)}
          className="inline-flex h-9 w-9 items-center justify-center border border-obsidian-900/20 text-obsidian-900 disabled:opacity-30"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export function CustomTourBooking({ tour, departures }: { tour: CustomTour; departures: DepartureAvailability[] }) {
  const isPrivate = tour.kind === "private";
  const [departureId, setDepartureId] = useState("");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const [guests, setGuests] = useState(2);

  const chosen = departures.find((d) => d.id === departureId);
  // Private: the whole vehicle, so the departure must be untouched. Group: enough seats for everyone (infants take a seat when priced).
  const seatsNeeded = isPrivate ? 1 : adults + children + infants;
  const isBookable = (d: DepartureAvailability) => (isPrivate ? d.seatsAvailable >= d.capacityTotal && guests <= d.capacityTotal : d.seatsAvailable >= seatsNeeded);
  const maxGuests = isPrivate ? Math.max(...departures.map((d) => d.capacityTotal), 1) : 12;

  const total = useMemo(() => {
    if (!chosen) return null;
    if (isPrivate) return chosen.price;
    return adults * chosen.price + children * (chosen.childPrice ?? chosen.price) + infants * (chosen.infantPrice ?? 0);
  }, [chosen, isPrivate, adults, children, infants]);

  const describe = (d: DepartureAvailability) =>
    isPrivate
      ? `${money(d.price)} per vehicle · ${isBookable(d) ? "available" : "already booked"}`
      : `${money(d.price)} per adult · ${d.seatsAvailable} ${d.seatsAvailable === 1 ? "seat" : "seats"} left`;

  const bookHref = chosen
    ? `/book?${new URLSearchParams(
        isPrivate
          ? { departureId: chosen.id, guests: String(guests) }
          : { departureId: chosen.id, guests: String(adults + children), adults: String(adults), children: String(children), ...(infants > 0 ? { infants: String(infants) } : {}) },
      ).toString()}`
    : null;
  const requestHref = `/contact-us?${new URLSearchParams({ experience: tour.slug, guests: String(isPrivate ? guests : adults + children + infants) }).toString()}#enquiry`;
  const fromPrice = Math.min(...departures.map((d) => d.price));

  return (
    <div className="border border-obsidian-900/10 bg-white p-6 sm:p-8" aria-label={`Book ${tour.title}`}>
      <p className="text-[11px] uppercase tracking-[0.24em] text-obsidian-900/60">{isPrivate ? "Private tour" : "Group tour"}</p>
      <p className="mt-3 font-serif text-3xl font-light text-obsidian-900">
        {chosen ? money(chosen.price) : `From ${money(fromPrice)}`}{" "}
        <span className="text-base text-obsidian-900/60">{isPrivate ? "per vehicle" : "per adult"}</span>
      </p>
      <p className="mt-1 text-sm text-obsidian-900/65">
        {isPrivate ? `Up to ${maxGuests} guests · taxes included` : "Youth (6–15) and infant (0–5) fares below · taxes included"}
      </p>

      <div className="mt-6">
        <DepartureCalendar departures={departures} isBookable={isBookable} value={departureId} onChange={setDepartureId} describe={describe} collapseOnSelect />
      </div>

      <div className="mt-5 divide-y divide-obsidian-900/10 border-y border-obsidian-900/10">
        {isPrivate ? (
          <Counter label="Guests" note={`Up to ${maxGuests} in the vehicle`} value={guests} min={1} max={maxGuests} onChange={setGuests} />
        ) : (
          <>
            <Counter label="Adults" note="Age 16+" value={adults} min={1} max={12 - children - infants} onChange={setAdults} />
            <Counter label="Youth" note={`Age 6–15${chosen?.childPrice != null ? ` · ${money(chosen.childPrice)}` : ""}`} value={children} min={0} max={12 - adults - infants} onChange={setChildren} />
            <Counter label="Infants" note={`Age 0–5${chosen?.infantPrice != null ? ` · ${money(chosen.infantPrice)}` : ""}`} value={infants} min={0} max={12 - adults - children} onChange={setInfants} />
          </>
        )}
      </div>

      {total != null && (
        <p className="mt-4 flex items-center justify-between text-sm text-obsidian-900">
          <span>Estimated total</span>
          <span className="font-serif text-lg">{money(total)}</span>
        </p>
      )}

      {bookHref && chosen && isBookable(chosen) ? (
        <Link
          href={bookHref}
          className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 bg-obsidian-900 px-5 text-xs uppercase tracking-[0.22em] text-white transition-colors hover:bg-obsidian-800"
        >
          Book now
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      ) : (
        <button type="button" disabled className="mt-5 inline-flex h-12 w-full items-center justify-center bg-obsidian-900/30 px-5 text-xs uppercase tracking-[0.22em] text-white">
          {chosen ? "Not enough seats on this date" : "Choose a date to book"}
        </button>
      )}
      <p className="mt-3 text-center text-xs text-obsidian-900/60">
        Another time or a bigger group?{" "}
        <Link href={requestHref} className="underline underline-offset-4 hover:text-obsidian-900">
          Send us a request
        </Link>
      </p>
    </div>
  );
}
