"use client";

// Tour search / all experiences, laid out like the listing pages of GetYourGuide and Viator:
// a header with the keyword field, type chips, a sticky filter bar (destination, guests, date,
// sort) with the live result count, then results grouped by type in the shared TourCard grid.
//
// Filters live in the URL (/search?q=&category=&seats=&date=), so a search can be shared or
// bookmarked and Back restores it. The server renders the first result set from the same params,
// so the page works without JS.
//
// Results are only the experiences Frost Peak offers (lib/experiences.ts, the home rail's list:
// owner's doc, 2026-11-05), each shown when it runs for the party on the chosen date. The bar
// shows the chosen experience type (not a destination), and a party over 12 goes to the contact page.

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { CalendarDays, ChevronRight, Compass, Search, SlidersHorizontal, Users, X } from "lucide-react";
import { Dropdown } from "@/components/forms/Dropdown";
import { TourCard, fromPrice } from "@/components/tours/TourCard";
import { ExperienceCard } from "@/components/home/TopExperiences";
import { MAX_SEARCH_GUESTS, buildExperienceTabs, groupEnquiryHref, guestOptions, type ExperienceCard as Experience } from "@/lib/experiences";
import type { TourWithAvailability } from "@/lib/api/types";
import { openDatePicker } from "@/lib/utils/datePicker";

export interface SearchFilters {
  q: string;
  category: string;
  seats: number;
  date: string;
}

const CATEGORY_LABELS: Record<string, string> = {
  SHARED: "Shared tours",
  PRIVATE: "Private tours",
  MULTIDAY: "Multi-Day Journeys",
  SHUTTLE: "Lake shuttles",
  TICKET: "Activity tickets",
};
const CATEGORIES = Object.keys(CATEGORY_LABELS) as (keyof typeof CATEGORY_LABELS)[];

const SORTS = [
  { value: "recommended", label: "Recommended" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
] as const;
type SortValue = (typeof SORTS)[number]["value"];

const KEYWORD_URL_DELAY_MS = 300;
const EMPTY: SearchFilters = { q: "", category: "ALL", seats: 1, date: "" };
const CONTROL =
  "h-11 w-full appearance-none rounded-none border border-obsidian-900/15 bg-white pl-10 pr-4 text-sm text-obsidian-900 focus:border-obsidian-900 focus:outline-none focus:ring-1 focus:ring-obsidian-900";

function todayIso() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}

/** The offered experiences that match the filters, in the home rail's order. */
export function filterExperiences(all: Experience[], filters: SearchFilters) {
  const keyword = filters.q.trim().toLowerCase();
  return all.filter((card) => {
    if (filters.category !== "ALL" && card.category !== filters.category) return false;
    if (keyword && !card.text.includes(keyword)) return false;
    return card.fits(filters.seats, filters.date);
  });
}

function filtersToQuery(filters: SearchFilters) {
  const params = new URLSearchParams();
  if (filters.q.trim()) params.set("q", filters.q.trim());
  if (filters.category !== "ALL") params.set("category", filters.category);
  if (filters.seats !== 1) params.set("seats", String(filters.seats));
  if (filters.date) params.set("date", filters.date);
  return params.toString();
}

// "Price on request" (0) always sorts after priced experiences.
const cardPrice = (c: Experience) => (c.kind === "tour" ? fromPrice(c.tour) : c.price);
const priceKey = (c: Experience, dir: 1 | -1) => {
  const p = cardPrice(c);
  return p > 0 ? p * dir : Number.POSITIVE_INFINITY;
};
const rating = (c: Experience) => (c.kind === "tour" ? [c.tour.rating, c.tour.reviewCount] : [0, 0]);

export function TourSearch({ tours, initialFilters }: { tours: TourWithAvailability[]; initialFilters: SearchFilters }) {
  const router = useRouter();
  const pathname = usePathname();
  const [filters, setFilters] = useState<SearchFilters>(initialFilters);
  const [sort, setSort] = useState<SortValue>("recommended");
  const update = (patch: Partial<SearchFilters>) => setFilters((current) => ({ ...current, ...patch }));

  // Mirror filters into the URL; typing is debounced so each keystroke isn't a history entry.
  useEffect(() => {
    const timer = setTimeout(() => {
      const query = filtersToQuery(filters);
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    }, KEYWORD_URL_DELAY_MS);
    return () => clearTimeout(timer);
  }, [filters, pathname, router]);

  const offered = useMemo(() => {
    const tabs = buildExperienceTabs(tours);
    return CATEGORIES.flatMap((c) => tabs[c as keyof typeof tabs]);
  }, [tours]);
  const categories = useMemo(() => ["ALL", ...CATEGORIES.filter((c) => offered.some((x) => x.category === c))], [offered]);

  const results = useMemo(() => {
    const filtered = filterExperiences(offered, filters);
    if (sort === "recommended") return filtered;
    return [...filtered].sort((a, b) => {
      if (sort === "price-asc") return priceKey(a, 1) - priceKey(b, 1);
      if (sort === "price-desc") return priceKey(a, -1) - priceKey(b, -1);
      const [ra, ca] = rating(a);
      const [rb, cb] = rating(b);
      return rb - ra || cb - ca;
    });
  }, [offered, filters, sort]);

  // More than 12 guests: the team plans it (owner's doc, 2026-11-05).
  const chooseGuests = (value: string) => {
    const seats = Number(value) || 1;
    if (seats > MAX_SEARCH_GUESTS) router.push(groupEnquiryHref(filters.date || undefined));
    else update({ seats });
  };

  const sections = useMemo(() => {
    if (filters.category !== "ALL") return [{ category: filters.category, items: results }];
    return categories
      .filter((c) => c !== "ALL")
      .map((category) => ({ category, items: results.filter((t) => t.category === category) }))
      .filter((s) => s.items.length > 0);
  }, [filters.category, results, categories]);

  const hasActiveFilters = filtersToQuery(filters) !== "";

  return (
    <div className="bg-alabaster text-obsidian-900">
      {/* Header + keyword */}
      <section className="border-b border-obsidian-900/10 bg-alabaster-50">
        <div className="mx-auto max-w-7xl px-page pb-8 pt-10 text-center sm:pt-14">
          <nav aria-label="Breadcrumb" className="mb-5">
            <ol className="flex items-center justify-center gap-1.5 text-xs uppercase tracking-[0.16em] text-slate-600">
              <li>
                <Link href="/" className="hover:text-obsidian-900 hover:underline">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="h-3.5 w-3.5" />
              </li>
              <li aria-current="page" className="text-obsidian-900">
                All experiences
              </li>
            </ol>
          </nav>
          <h1 className="font-serif text-balance text-4xl font-light leading-[1.05] tracking-tight text-obsidian-900 sm:text-5xl">Find your Rockies tour</h1>
          <p className="mx-auto mt-3 max-w-2xl text-lg font-light text-slate-600">Tours and shuttles across Banff, Lake Louise, Moraine Lake, Yoho and Jasper.</p>

          <label className="relative mx-auto mt-7 block max-w-3xl text-left">
            <span className="sr-only">Search tours</span>
            <Search className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-obsidian-700" aria-hidden="true" />
            <input
              type="search"
              value={filters.q}
              onChange={(e) => update({ q: e.target.value })}
              placeholder="Search Moraine Lake, sunrise, Icefields…"
              className="h-14 w-full rounded-none border border-obsidian-900/15 bg-white pl-14 pr-5 text-base text-obsidian-900 placeholder:text-slate-500 focus:border-obsidian-900 focus:outline-none focus:ring-1 focus:ring-obsidian-900"
            />
          </label>

          <div role="group" aria-label="Filter by type" className="vc-rail -mx-page mt-5 flex gap-2 overflow-x-auto px-page [&>*:first-child]:ml-auto [&>*:last-child]:mr-auto">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={filters.category === c}
                onClick={() => update({ category: c })}
                className={`min-h-11 shrink-0 rounded-none border px-5 text-xs uppercase tracking-[0.14em] transition-colors ${
                  filters.category === c ? "border-obsidian-900 bg-obsidian-900 text-alabaster" : "border-obsidian-900/15 bg-white text-obsidian-900 hover:border-obsidian-900/45"
                }`}
              >
                {c === "ALL" ? "All experiences" : CATEGORY_LABELS[c]}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Sticky filter bar */}
      <div className="z-20 mx-auto mt-6 max-w-7xl px-page lg:sticky lg:top-[calc(var(--vc-header-h,80px)+16px)]">
        <div className="grid gap-2 rounded-none border border-obsidian-900/15 bg-white p-2 sm:grid-cols-2 lg:grid-cols-[1.2fr_0.8fr_1fr_1fr_auto] lg:items-center lg:rounded-none">
          <Dropdown
            variant="pill"
            label="Experience"
            hideLabel
            icon={Compass}
            value={filters.category}
            onChange={(v) => update({ category: v })}
            options={categories.map((c) => ({ value: c, label: c === "ALL" ? "All experiences" : CATEGORY_LABELS[c] }))}
          />
          <Dropdown
            variant="pill"
            label="Guests"
            hideLabel
            icon={Users}
            value={String(filters.seats)}
            onChange={chooseGuests}
            options={guestOptions()}
          />
          <label className="relative block">
            <span className="sr-only">Date</span>
            <CalendarDays className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ocean-600" aria-hidden="true" />
            <input type="date" value={filters.date} min={todayIso()} onChange={(e) => update({ date: e.target.value })} onClick={openDatePicker} onFocus={openDatePicker} className={CONTROL} />
          </label>
          <Dropdown
            variant="pill"
            label="Sort by"
            hideLabel
            icon={SlidersHorizontal}
            value={sort}
            onChange={(v) => setSort(v as SortValue)}
            options={SORTS.map((s) => ({ value: s.value, label: s.label }))}
          />
          <p className="px-3 text-sm text-slate-600 sm:col-span-2 lg:col-span-1 lg:whitespace-nowrap" aria-live="polite">
            {results.length} {results.length === 1 ? "result" : "results"}
          </p>
        </div>
      </div>

      {/* Results */}
      <div className="mx-auto max-w-7xl px-page pb-20 pt-10">
        {hasActiveFilters && (
          <button
            type="button"
            onClick={() => setFilters(EMPTY)}
            className="mb-6 inline-flex h-10 items-center gap-1.5 rounded-none border border-obsidian-900/15 bg-white px-4 text-xs uppercase tracking-[0.14em] text-obsidian-900 hover:bg-alabaster-200"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            Clear filters
          </button>
        )}

        {results.length === 0 ? (
          <div className="mx-auto max-w-xl rounded-none border border-obsidian-900/15 bg-white p-10 text-center">
            <Search className="mx-auto h-8 w-8 text-obsidian-800" aria-hidden="true" />
            <h2 className="mt-4 font-serif text-2xl font-light text-obsidian-900">No tours match these filters</h2>
            <p className="mt-2 text-base text-slate-600">
              {filters.date ? "Nothing runs that day with room for your party. Try another date or a smaller group." : "Try a different keyword or experience."}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={() => setFilters(EMPTY)} className="inline-flex h-11 items-center rounded-none bg-obsidian-900 px-6 text-xs font-medium uppercase tracking-[0.16em] text-alabaster hover:bg-obsidian-800">
                Clear filters
              </button>
              <Link href="/concierge" className="inline-flex h-11 items-center rounded-none border border-obsidian-900/20 px-6 text-xs uppercase tracking-[0.16em] text-obsidian-900 hover:bg-alabaster">
                Ask the concierge
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-14">
            {sections.map((section) => (
              <section key={section.category} aria-labelledby={`results-${section.category}`}>
                <div className="mb-6 flex items-baseline justify-between gap-4 border-b border-obsidian-900/10 pb-3">
                  <h2 id={`results-${section.category}`} className="font-serif text-2xl font-light tracking-tight text-obsidian-900 sm:text-3xl">
                    {CATEGORY_LABELS[section.category] ?? "Experiences"}
                  </h2>
                  <span className="text-sm text-slate-600">{section.items.length}</span>
                </div>
                <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
                  {section.items.map((card) => (
                    <li key={card.key}>
                      {card.kind === "tour" ? (
                        <TourCard tour={card.tour} title={card.title} image={card.image} seats={filters.seats} date={filters.date || undefined} />
                      ) : (
                        <ExperienceCard card={card} />
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
