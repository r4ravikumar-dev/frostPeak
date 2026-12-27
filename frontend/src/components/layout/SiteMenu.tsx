"use client";

// Site menu: the "Menu" button opens a full-screen light panel. Desktop: large serif section
// names on the left, that section's links in the middle, and a full-height photo of the section on
// the right with a short line and a link to its main page. Tablet: names and links, no photo.
// Phones: sections expand in place, each with its photo. Native <dialog>: focus stays inside,
// Escape closes it, focus returns to the Menu button. Opening and closing animate
// (globals.css .vc-menu); with reduced motion it simply appears.

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ArrowUpRight, ChevronDown, Mail, Menu, Phone, Sparkles, X } from "lucide-react";
import { BrandWordmark } from "@/components/brand/BrandMark";
import { isVisibleLink } from "@/lib/activityTickets";
import { GOOGLE_REVIEWS_URL } from "@/lib/reviews/links";
import { EMAIL, PHONE } from "@/lib/contact";

/** `external` links (Google Reviews) open in a new tab. */
type MenuLink = { title: string; description?: string; href: string; external?: boolean };
type MenuSection = {
  id: string;
  title: string;
  /** Main page of the section, linked under the photo. */
  href: string;
  tagline: string;
  image: { src: string; alt: string; position?: string };
  links: MenuLink[];
};

const newTab = (link: MenuLink) => (link.external ? { target: "_blank", rel: "noopener noreferrer" } : {});


export const MENU_SECTIONS: MenuSection[] = [
  {
    id: "group",
    title: "Group Tours",
    href: "/shared-tours",
    tagline: "Small groups, expert local guides, the Rockies' great lakes in a day.",
    image: { src: "/media/photos/moraine-lake-ten-peaks.webp", alt: "Moraine Lake below the Valley of the Ten Peaks", position: "50% 55%" },
    links: [
      { title: "Banff & Yoho Discovery", description: "Moraine Lake, Lake Louise, Emerald Lake and Banff", href: "/banff-highlights-tour" },
      { title: "Columbia Icefield Adventure", description: "The Icefields Parkway to the Athabasca Glacier", href: "/shared-tours-icefields-jasper" },
      { title: "All group tours", href: "/shared-tours" },
    ],
  },
  {
    id: "private",
    title: "Private Tours",
    href: "/private-tours",
    tagline: "Your own vehicle and guide. Your pace, your stops.",
    image: { src: "/media/photos/bow-lake-dock-sunrise.webp", alt: "Sunrise over the dock at Bow Lake", position: "50% 55%" },
    links: [
      { title: "Private Banff & Yoho", description: "Lake Louise, Moraine Lake and Yoho, just your group", href: "/banff-private-tour" },
      { title: "Private Columbia Icefield", description: "The Icefields Parkway in your own vehicle", href: "/icefields-jasper-private-tour" },
      { title: "Customize your itinerary", description: "Pick your places, dates and pace", href: "/customise-your-itinerary" },
      { title: "All private tours", href: "/private-tours" },
    ],
  },
  {
    id: "shuttles",
    title: "Shuttles",
    href: "/shuttles",
    tagline: "Moraine Lake and Lake Louise, from Canmore, Banff and Lake Louise Village.",
    image: { src: "/media/photos/moraine-lake-perfect-reflection.webp", alt: "Still morning reflection on Moraine Lake", position: "50% 45%" },
    links: [
      { title: "Moraine Lake & Lake Louise Shuttle", description: "All departures, pickup and return times", href: "/shuttles" },
      { title: "Hotel pickup finder", description: "Your pickup point and where to wait", href: "/pickup-finder" },
    ],
  },
  {
    id: "multiday",
    title: "Multi-Day Journeys",
    href: "/multi-day-tour-package-for-banff",
    tagline: "Two, three and four days through Banff, Yoho and the Icefields.",
    image: { src: "/media/photos/bow-lake-reflection.webp", alt: "Bow Lake mirroring the peaks", position: "50% 50%" },
    links: [
      { title: "Two-Day Rockies Explorer", href: "/two-day-rockies-explorer" },
      { title: "Three-Day Rockies Discovery", href: "/three-day-rockies-discovery" },
      { title: "Four-Day Rockies & Jasper", href: "/four-day-rockies-and-jasper" },
      { title: "All multi-day journeys", href: "/multi-day-tour-package-for-banff" },
      { title: "Banff activity tickets", description: "Gondola, Icefield, lake cruises", href: "/banff-activity-tickets" },
    ].filter(isVisibleLink),
  },
  {
    id: "destinations",
    title: "Destinations",
    href: "/destinations",
    tagline: "Five parks and lakes we know by heart.",
    image: { src: "/media/photos/emerald-lake-island.webp", alt: "Emerald Lake in Yoho National Park", position: "50% 50%" },
    links: [
      { title: "Banff National Park", href: "/destinations/banff-national-park" },
      { title: "Lake Louise", href: "/destinations/lake-louise" },
      { title: "Moraine Lake", href: "/destinations/moraine-lake" },
      { title: "Yoho National Park", href: "/destinations/yoho-national-park" },
      { title: "Jasper National Park", href: "/destinations/jasper-national-park" },
      { title: "All destinations", href: "/destinations" },
    ],
  },
  {
    id: "about",
    title: "About",
    href: "/about-us",
    tagline: "Local guides from the Bow Valley, since 2018.",
    image: { src: "/media/photos/guide-with-guests.webp", alt: "A Frost Peak guide with guests", position: "50% 40%" },
    links: [
      { title: "Our story", href: "/about-us" },
      { title: "Gallery", href: "/gallery" },
      { title: "FAQ & cancellation", href: "/faq" },
      { title: "Search tours & dates", href: "/search" },
      { title: "Leave a review", description: "Share your experience on Google", href: GOOGLE_REVIEWS_URL, external: true },
      { title: "Affiliate & Partner Program", description: "Hotels, agents and creators", href: "/affiliates" },
    ],
  },
  {
    id: "contact",
    title: "Contact",
    href: "/contact-us",
    tagline: "Questions, group bookings or a private journey: we reply within a day.",
    image: { src: "/media/photos/lake-louise-chateau-view.webp", alt: "Lake Louise and the Victoria Glacier", position: "50% 50%" },
    links: [
      { title: "Contact us", description: "Send us a message", href: "/contact-us" },
      { title: "Private & group enquiries", description: "Tell us your dates and group size", href: "/contact-us#enquiry" },
      { title: "AI Concierge", description: "Answers any time, day or night", href: "/concierge" },
    ],
  },
];

// Open/close timing, shared with the CSS in globals.css (.vc-menu).
const CLOSE_MS = 320;

export function SiteMenu() {
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [active, setActive] = useState(MENU_SECTIONS[0].id);
  const [expanded, setExpanded] = useState<string | null>(null);

  const open = () => {
    const el = dialog.current;
    if (!el || el.open) return;
    setClosing(false);
    setIsOpen(true);
    el.showModal();
    document.documentElement.style.overflow = "hidden"; // the page behind doesn't scroll
  };

  // Close with the exit animation, then really close (focus returns to the Menu button).
  const close = useCallback(() => {
    const el = dialog.current;
    if (!el || !el.open) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setClosing(true);
    window.setTimeout(() => {
      el.close();
      setClosing(false);
    }, reduce ? 0 : CLOSE_MS);
  }, []);

  // Links route client-side, so close the menu once the new page shows.
  useEffect(() => {
    close();
  }, [pathname, close]);

  const section = MENU_SECTIONS.find((s) => s.id === active) ?? MENU_SECTIONS[0];

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        className="vc-menu-btn inline-flex h-11 items-center gap-2.5 rounded-full px-3 text-sm uppercase tracking-[0.18em] text-obsidian-900 hover:bg-obsidian-900/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean-600"
      >
        <Menu className="h-5 w-5" aria-hidden="true" />
        {/* Icon-only on phones so the centred brand name has room; still announced as "Menu". */}
        <span className="max-sm:sr-only">Menu</span>
      </button>

      <dialog
        ref={dialog}
        aria-label="Site menu"
        data-closing={closing || undefined}
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onClose={() => {
          setIsOpen(false);
          document.documentElement.style.overflow = "";
        }}
        className="vc-menu"
      >
        <nav aria-label="Site menu" className="vc-menu-panel flex h-[100dvh] w-screen flex-col text-obsidian-900">
          {/* Top row: close, brand, book/enquire */}
          <div className="grid grid-cols-[1fr_auto_1fr] items-center border-b border-obsidian-900/10 px-5 py-3 sm:px-10 sm:py-5 lg:px-14">
            <button
              type="button"
              onClick={close}
              className="inline-flex h-11 w-fit items-center gap-2.5 rounded-full px-3 text-sm uppercase tracking-[0.18em] text-obsidian-900 hover:bg-obsidian-900/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-summit-600"
            >
              <X className="h-5 w-5" aria-hidden="true" />
              <span className="max-sm:sr-only">Close</span>
            </button>
            <Link href="/" className="text-obsidian-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-summit-600">
              <span className="max-sm:hidden"><BrandWordmark size={15} /></span>
              <span className="sm:hidden"><BrandWordmark size={12} /></span>
            </Link>
            <div className="flex items-center justify-end gap-2 sm:gap-3">
              <Link
                href="/contact-us#enquiry"
                className="hidden h-11 items-center px-4 text-xs uppercase tracking-[0.2em] text-obsidian-900 underline decoration-obsidian-900/30 underline-offset-[6px] hover:decoration-obsidian-900 md:inline-flex"
              >
                Enquire
              </Link>
              <Link
                href="/search"
                className="inline-flex h-10 items-center whitespace-nowrap bg-obsidian-900 px-3 text-[11px] uppercase tracking-[0.2em] text-white hover:bg-obsidian-800 sm:h-11 sm:px-6 sm:text-xs"
              >
                <span className="sm:hidden">Book</span>
                <span className="max-sm:hidden">Book now</span>
              </Link>
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto md:overflow-hidden">
            {/* Tablet and desktop: names | links | photo */}
            <div className="hidden h-full md:grid md:grid-cols-[minmax(260px,320px)_minmax(0,1fr)] lg:grid-cols-[minmax(280px,360px)_minmax(0,1fr)_minmax(0,44%)]">
              <ul className="overflow-y-auto border-r border-obsidian-900/10 px-10 py-10 lg:px-14 lg:py-12">
                {MENU_SECTIONS.map((s, i) => {
                  const on = active === s.id;
                  return (
                    <li key={s.id} className="vc-menu-item" style={{ "--i": i } as React.CSSProperties}>
                      <button
                        type="button"
                        onMouseEnter={() => setActive(s.id)}
                        onFocus={() => setActive(s.id)}
                        onClick={() => setActive(s.id)}
                        aria-current={on ? "true" : undefined}
                        className={`group flex w-full items-baseline gap-4 py-2.5 text-left transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-summit-600 ${
                          on ? "text-obsidian-900" : "text-obsidian-900/35 hover:text-obsidian-900/70"
                        }`}
                      >
                        <span className="w-6 shrink-0 text-[11px] tabular-nums tracking-[0.12em]">{String(i + 1).padStart(2, "0")}</span>
                        <span className="font-serif text-[1.75rem] font-light leading-tight lg:text-[2.1rem]">{s.title}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>

              <div className="overflow-y-auto px-10 py-10 lg:px-14 lg:py-12" aria-live="polite">
                <p className="text-[11px] uppercase tracking-[0.28em] text-obsidian-900/55">{section.title}</p>
                <ul key={section.id} className="vc-menu-links mt-6 divide-y divide-obsidian-900/10 border-y border-obsidian-900/10">
                  {section.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        {...newTab(link)}
                        className="group flex items-center justify-between gap-6 py-4 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-summit-600"
                      >
                        <span>
                          <span className="block text-lg font-light text-obsidian-900">{link.title}</span>
                          {link.description && <span className="mt-0.5 block text-sm text-obsidian-900/55">{link.description}</span>}
                          {link.external && <span className="sr-only"> (opens in a new tab)</span>}
                        </span>
                        {link.external ? (
                          <ArrowUpRight className="h-4 w-4 shrink-0 text-obsidian-900/40 transition-colors group-hover:text-obsidian-900" aria-hidden="true" />
                        ) : (
                          <ArrowRight className="h-4 w-4 shrink-0 -translate-x-1 text-obsidian-900/30 transition-[transform,color] group-hover:translate-x-0 group-hover:text-obsidian-900" aria-hidden="true" />
                        )}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="relative hidden overflow-hidden bg-obsidian-950 lg:block">
                {MENU_SECTIONS.map((s) => (
                  <Image
                    key={s.id}
                    src={s.image.src}
                    alt={s.id === section.id ? s.image.alt : ""}
                    fill
                    sizes="44vw"
                    style={{ objectPosition: s.image.position ?? "50% 50%" }}
                    className={`object-cover transition-opacity duration-700 ease-out ${s.id === section.id ? "opacity-100" : "opacity-0"}`}
                  />
                ))}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian-950/80 via-obsidian-950/20 to-transparent" />
                <div key={section.id} className="vc-menu-links absolute inset-x-0 bottom-0 p-10 text-white">
                  <p className="max-w-md font-serif text-2xl font-light leading-snug text-white [text-shadow:0_1px_16px_rgba(0,0,0,0.45)]">{section.tagline}</p>
                  <Link
                    href={section.href}
                    className="mt-5 inline-flex h-11 items-center gap-2 text-xs uppercase tracking-[0.22em] text-white underline decoration-white/40 underline-offset-[6px] hover:decoration-white"
                  >
                    Explore {section.title.toLowerCase()}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Phones: sections expand in place, each with its photo */}
            <ul className="divide-y divide-obsidian-900/10 px-5 py-2 md:hidden">
              {MENU_SECTIONS.map((s, i) => {
                const isExpanded = expanded === s.id;
                return (
                  <li key={s.id} className="vc-menu-item" style={{ "--i": i } as React.CSSProperties}>
                    <button
                      type="button"
                      onClick={() => setExpanded(isExpanded ? null : s.id)}
                      aria-expanded={isExpanded}
                      aria-controls={`menu-section-${s.id}`}
                      className="flex min-h-[60px] w-full items-center justify-between py-3 text-left focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-summit-600"
                    >
                      <span className="font-serif text-2xl font-light">{s.title}</span>
                      <ChevronDown className={`h-5 w-5 text-obsidian-900/50 transition-transform duration-300 ${isExpanded ? "rotate-180" : ""}`} aria-hidden="true" />
                    </button>
                    <div id={`menu-section-${s.id}`} hidden={!isExpanded} className="pb-5">
                      <Link href={s.href} className="relative block aspect-[16/9] overflow-hidden bg-obsidian-950">
                        <Image src={s.image.src} alt={s.image.alt} fill sizes="100vw" style={{ objectPosition: s.image.position ?? "50% 50%" }} className="object-cover" />
                        <span className="absolute inset-0 bg-gradient-to-t from-obsidian-950/70 to-transparent" />
                        <span className="absolute inset-x-4 bottom-3 text-sm leading-snug text-white">{s.tagline}</span>
                      </Link>
                      <ul className="mt-2">
                        {s.links.map((link) => (
                          <li key={link.href}>
                            <Link
                              href={link.href}
                              {...newTab(link)}
                              className="flex min-h-12 items-center justify-between gap-4 border-b border-obsidian-900/10 py-3 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-summit-600"
                            >
                              <span>
                                <span className="block text-base text-obsidian-900">{link.title}</span>
                                {link.description && <span className="mt-0.5 block text-xs text-obsidian-900/55">{link.description}</span>}
                                {link.external && <span className="sr-only"> (opens in a new tab)</span>}
                              </span>
                              <ArrowRight className="h-4 w-4 shrink-0 text-obsidian-900/35" aria-hidden="true" />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Bottom row: phone, email, concierge */}
          <div className="flex flex-wrap items-center gap-x-7 gap-y-1 border-t border-obsidian-900/10 px-5 py-3 text-sm text-obsidian-900/75 sm:px-10 lg:px-14">
            <a href={PHONE.href} className="inline-flex h-11 items-center gap-2 whitespace-nowrap hover:text-obsidian-900">
              <Phone className="h-4 w-4" aria-hidden="true" />
              {PHONE.label}
            </a>
            <a href={`mailto:${EMAIL}`} className="inline-flex h-11 items-center gap-2 whitespace-nowrap hover:text-obsidian-900">
              <Mail className="h-4 w-4" aria-hidden="true" />
              {EMAIL}
            </a>
            <Link href="/concierge" className="inline-flex h-11 items-center gap-2 whitespace-nowrap hover:text-obsidian-900">
              <Sparkles className="h-4 w-4 text-summit-700" aria-hidden="true" />
              AI Concierge
            </Link>
          </div>
        </nav>
      </dialog>
    </>
  );
}
