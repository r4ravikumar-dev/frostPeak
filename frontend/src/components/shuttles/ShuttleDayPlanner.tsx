"use client";

// Shuttles page booking bar + departure cards (owner's doc, "Choose your lake day"): Date → Pickup
// location → Available departures, then one card per departure for that date (seven in June–July,
// five in August–September) so guests can compare time at each lake. A card books online when a
// live departure exists for that date and pickup time; otherwise it opens a prefilled request.

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays, ChevronDown, Clock, MapPin, Users } from "lucide-react";
import {
  SHUTTLE_CAPACITY,
  SHUTTLE_PICKUPS,
  calculateCanmorePickup,
  calculateSamsonPickup,
  clock,
  clockRange,
  departuresFor,
  firstShuttleDate,
  inSeason,
  shuttleFareCad,
  type ShuttleDeparture,
  type ShuttlePickup,
} from "@/lib/shuttleSchedule";

export interface LiveShuttleDeparture {
  id: string;
  date: string;
  /** 24h "HH:MM". */
  time: string;
  price: number;
  seatsAvailable: number;
}

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const longDate = (d: string) => {
  const p = new Date(`${d}T00:00:00Z`);
  return Number.isNaN(p.getTime()) ? d : `${DAYS[p.getUTCDay()]}, ${MONTHS[p.getUTCMonth()]} ${p.getUTCDate()}`;
};

const fieldClass =
  "h-12 w-full rounded-none border border-obsidian-900/15 bg-white px-3.5 text-base text-obsidian-900 focus:border-ocean-600 focus:outline-none focus:ring-2 focus:ring-ocean-600/25";

export function ShuttleDayPlanner({ today, live, fromPrice }: { today: string; live: LiveShuttleDeparture[]; fromPrice: number | null }) {
  const [date, setDate] = useState(() => firstShuttleDate(today));
  const [pickup, setPickup] = useState<ShuttlePickup>("banff");
  const [chosen, setChosen] = useState<number | null>(null);

  const departures = useMemo(() => departuresFor(date), [date]);
  // A link to one departure (/shuttles#shuttle-departure-3, where the old shuttle product pages
  // redirect) selects that card.
  useEffect(() => {
    const n = Number(/^#shuttle-departure-(\d)$/.exec(window.location.hash)?.[1]);
    if (n) setChosen(n);
  }, []);
  const pickupLabel = SHUTTLE_PICKUPS.find((p) => p.id === pickup)!.short;

  const liveFor = (d: ShuttleDeparture) => {
    const times = [d.pickup.canmore, d.pickup.banff].filter(Boolean);
    return live.find((l) => l.date === date && times.includes(l.time));
  };

  const bookHref = (d: ShuttleDeparture) => {
    const match = liveFor(d);
    return match && match.seatsAvailable > 0 ? `/book?departureId=${match.id}` : `/contact-us?shuttle=${d.number}&date=${date}&pickup=${pickup}`;
  };
  const chosenDeparture = departures.find((d) => d.number === chosen);

  const choose = (n: string) => {
    const num = Number(n) || null;
    setChosen(num);
  };

  return (
    <div>
      {/* Booking bar */}
      <form
        onSubmit={(e) => e.preventDefault()}
        aria-label="Find a shuttle departure"
        className="mx-auto grid max-w-6xl gap-3 rounded-none border border-obsidian-900/10 bg-white p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-[1fr_1fr_1.3fr_auto] lg:items-end"
      >
        <label className="block">
          <span className="mb-1.5 flex items-center gap-1.5 text-sm text-slate-600">
            <CalendarDays className="h-4 w-4 text-ocean-600" aria-hidden="true" />
            Date
          </span>
          <input type="date" value={date} min={today} onChange={(e) => e.target.value && (setDate(e.target.value), setChosen(null))} className={fieldClass} />
        </label>
        <label className="block">
          <span className="mb-1.5 flex items-center gap-1.5 text-sm text-slate-600">
            <MapPin className="h-4 w-4 text-ocean-600" aria-hidden="true" />
            Pickup location
          </span>
          <select value={pickup} onChange={(e) => setPickup(e.target.value as ShuttlePickup)} className={fieldClass}>
            {SHUTTLE_PICKUPS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 flex items-center gap-1.5 text-sm text-slate-600">
            <Clock className="h-4 w-4 text-ocean-600" aria-hidden="true" />
            {/* The count sits up here, not as a choice in the list (migration doc, 9 Nov 2026). */}
            Available departures{departures.length ? ` (${departures.length})` : ""}
          </span>
          <select value={chosen ?? ""} onChange={(e) => choose(e.target.value)} disabled={departures.length === 0} className={`${fieldClass} disabled:bg-obsidian-50 disabled:text-slate-500`}>
            <option value="" disabled>
              {departures.length ? "Choose a time" : "No departures"}
            </option>
            {departures.map((d) => (
              <option key={d.number} value={d.number}>
                {d.name}
                {d.pickup[pickup] ? ` · ${clock(d.pickup[pickup]!)}` : ""}
              </option>
            ))}
          </select>
        </label>
        {/* Book Now sits in the bar: full width on phones, beside the fields on large screens. */}
        <div className="sm:col-span-2 lg:col-span-1">
          {chosenDeparture ? (
            <Link
              href={bookHref(chosenDeparture)}
              className="inline-flex h-12 w-full items-center justify-center gap-2 bg-obsidian-900 px-7 text-xs uppercase tracking-[0.22em] text-white hover:bg-obsidian-800 lg:w-auto"
            >
              Book Now
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          ) : (
            <span
              aria-disabled="true"
              className="inline-flex h-12 w-full cursor-not-allowed items-center justify-center gap-2 bg-obsidian-100 px-7 text-xs uppercase tracking-[0.22em] text-slate-500 lg:w-auto"
            >
              Book Now
            </span>
          )}
        </div>
        {chosenDeparture && (
          <p className="text-sm leading-snug text-slate-700 sm:col-span-2 lg:col-span-4" aria-live="polite">
            <span className="text-obsidian-900">
              {chosenDeparture.name}
              {chosenDeparture.pickup[pickup] ? ` · ${clock(chosenDeparture.pickup[pickup]!)} from ${pickupLabel}` : ` · ${pickupLabel}`}
            </span>
            {" · "}
            {longDate(date)} · back in Banff around {clock(chosenDeparture.returnBanff)}
          </p>
        )}
      </form>

      <div className="mx-auto mt-14 max-w-3xl text-center">
        <h3 className="text-balance text-2xl font-light tracking-tight text-obsidian-900 sm:text-3xl">Find Your Ideal Departure</h3>
        <p className="mt-3 text-base text-slate-600">
          Compare pickup times, time at each lake and your estimated return. Every departure includes both lakes and round-trip transportation.
        </p>
        <p className="mt-4 text-sm text-obsidian-900" aria-live="polite">
          {departures.length > 0 ? `${departures.length} departures on ${longDate(date)} from ${pickupLabel}` : `${longDate(date)}: the shuttle operates June 1 to October 12.`}
        </p>
      </div>

      {departures.length === 0 ? (
        <div className="mx-auto mt-8 max-w-xl rounded-none bg-white p-6 text-center ring-1 ring-obsidian-900/[0.07]">
          <p className="text-base text-slate-700">Shuttles operate June 1 to October 12. Pick a date in season to see departures.</p>
          {!inSeason(today) && (
            <button type="button" onClick={() => setDate(firstShuttleDate(today))} className="mt-4 text-base text-ocean-700 underline underline-offset-4">
              Show {longDate(firstShuttleDate(today))}
            </button>
          )}
        </div>
      ) : (
        <ul className="mx-auto mt-10 max-w-6xl space-y-4">
          {departures.map((d) => {
            const match = liveFor(d);
            const soldOut = match != null && match.seatsAvailable <= 0;
            const price = match?.price ?? shuttleFareCad(d.number) ?? fromPrice;
            const href = bookHref(d);
            const banffTime = d.pickup.banff || "03:15";
            const canmoreTime = d.pickup.canmore || calculateCanmorePickup(banffTime);
            const samsonTime = d.pickup.samson || calculateSamsonPickup(banffTime);
            const pickupTime = { canmore: canmoreTime, banff: banffTime, samson: samsonTime }[pickup];
            const returnTime = { canmore: d.returnCanmore, banff: d.returnBanff, samson: d.returnSamson }[pickup];
            const stops: { label: string; time: string; note: string; until?: string }[] = [
              { label: pickupLabel, time: clock(pickupTime), note: "Pickup" },
              { label: "Moraine Lake", time: clock(d.moraine[0]), note: "Arrive", until: clock(d.moraine[1]) },
              { label: "Lake Louise", time: clock(d.louise[0]), note: "Arrive", until: clock(d.louise[1]) },
              { label: pickupLabel, time: clock(returnTime), note: "Est. return" },
            ];
            const pickups: [string, string][] = [
              ["Canmore", clock(canmoreTime)],
              ["Banff", clock(banffTime)],
              ["Lake Louise Village", clock(samsonTime)],
            ];
            const returns: [string, string][] = [
              ["Lake Louise Village", clock(d.returnSamson)],
              ["Banff", clock(d.returnBanff)],
              ["Canmore", clock(d.returnCanmore)],
            ];
            return (
              <li
                key={d.number}
                id={`shuttle-departure-${d.number}`}
                className={`scroll-mt-32 border bg-white transition-shadow ${chosen === d.number ? "border-obsidian-900 shadow-[0_24px_50px_-32px_rgba(12,12,12,0.55)]" : "border-obsidian-900/10"}`}
              >
                {/* Header strip: departure number, name, seats */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-obsidian-900/10 px-5 py-3 sm:px-8">
                  <div className="flex items-center gap-4">
                    <span className="whitespace-nowrap bg-obsidian-900 px-2.5 py-1 font-mono text-xs tracking-[0.18em] text-white">FP {String(d.number).padStart(2, "0")}</span>
                    <span className="text-[11px] uppercase tracking-[0.24em] text-obsidian-900/70">
                      Departure {d.number} &middot; {d.name}
                    </span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] ${
                      soldOut ? "text-red-700" : match ? "text-emerald-800" : "text-obsidian-900/60"
                    }`}
                  >
                    <Users className="h-3.5 w-3.5" aria-hidden="true" />
                    {soldOut ? "Sold out" : match ? `${match.seatsAvailable} of ${SHUTTLE_CAPACITY} seats left` : "Seats confirmed by email"}
                  </span>
                </div>

                <div className="grid gap-6 px-5 py-6 sm:px-8 sm:py-7 lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-10">
                  {/* Flight-board timeline: big times for the chosen pickup */}
                  <div>
                    <ol className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4" aria-label={`Departure ${d.number} timeline from ${pickupLabel}`}>
                      {stops.map((s, i) => (
                        <li key={`${s.label}-${i}`} className="relative">
                          <p className="text-[10px] uppercase tracking-[0.24em] text-obsidian-900/55">{s.note}</p>
                          <p className="mt-1 font-serif text-[2rem] font-light leading-none tabular-nums text-obsidian-900 sm:text-[2.4rem]">{s.time}</p>
                          <p className="relative mt-4 flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-obsidian-900">
                            <span className={`relative z-10 h-2 w-2 shrink-0 rounded-full ${i === 0 || i === stops.length - 1 ? "bg-obsidian-900" : "border border-obsidian-900 bg-white"}`} aria-hidden="true" />
                            {s.label}
                          </p>
                          {s.until && <p className="mt-1 pl-4 text-xs text-obsidian-900/55">Leaves {s.until}</p>}
                        </li>
                      ))}
                    </ol>

                    <details className="group mt-6 border-t border-obsidian-900/10 pt-4">
                      <summary className="flex cursor-pointer list-none items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-obsidian-900/70 hover:text-obsidian-900">
                        All pickup and return times
                        <ChevronDown className="h-3.5 w-3.5 transition-transform group-open:rotate-180" aria-hidden="true" />
                      </summary>
                      <div className="mt-4 grid gap-6 text-sm sm:grid-cols-2">
                        {([["Pickup", pickups], ["Est. return", returns]] as const).map(([title, rows]) => (
                          <dl key={title}>
                            <p className="text-[10px] uppercase tracking-[0.24em] text-obsidian-900/55">{title}</p>
                            {rows.map(([k, v]) => (
                              <div key={k} className="flex justify-between gap-4 border-b border-obsidian-900/[0.07] py-2">
                                <dt className="text-obsidian-900/70">{k}</dt>
                                <dd className="tabular-nums text-obsidian-900">{v}</dd>
                              </div>
                            ))}
                          </dl>
                        ))}
                      </div>
                    </details>
                  </div>

                  {/* Fare and booking */}
                  <div className="flex flex-col justify-between gap-4 border-t border-obsidian-900/10 pt-5 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
                    {price != null && (
                      <p>
                        <span className="block text-[10px] uppercase tracking-[0.24em] text-obsidian-900/55">Fare per person</span>
                        <span className="mt-1 block font-serif text-3xl font-light text-obsidian-900">CAD ${price}</span>
                        <span className="mt-1 block text-xs text-obsidian-900/60">Same fare for every age &middot; taxes included</span>
                      </p>
                    )}
                    {soldOut ? (
                      <span className="inline-flex h-12 w-full items-center justify-center border border-obsidian-900/15 text-xs uppercase tracking-[0.22em] text-obsidian-900/45">
                        Sold out
                      </span>
                    ) : (
                      <Link
                        href={href}
                        aria-label={`Book departure ${d.number}, ${d.name}, ${longDate(date)}`}
                        className="inline-flex h-12 w-full items-center justify-center gap-2 whitespace-nowrap bg-obsidian-900 px-4 text-[11px] uppercase tracking-[0.18em] text-white transition-colors hover:bg-obsidian-800"
                      >
                        Book this departure
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <p className="mx-auto mt-8 max-w-3xl text-center text-sm text-slate-600">
        All times are local Alberta time. Be ready 10 minutes before departure. Return times are approximate and may vary with traffic and road conditions.
      </p>
    </div>
  );
}
