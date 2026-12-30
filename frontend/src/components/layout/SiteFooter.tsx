"use client";

// Frost Peak's own footer (2026-12-30), on a night-blue surface:
//   1. talk band   "Talk to a local": phone, email and the live Canmore time in three columns
//   2. main        brand and one line; Tours, Help and Follow columns
//   3. promises    one quiet line of booking promises
//   4. bottom bar  copyright, legal links, back to top
// Task pages (checkout, sign-in, account) skip the talk band.
// Not a <footer> landmark: AppShell renders it inside <main>, where contentinfo isn't allowed.
// Bottom padding keeps the last links clear of the floating concierge and phone booking bar.

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { ArrowUp, ArrowUpRight, Clock, Mail, Phone } from "lucide-react";
import { BrandMark } from "@/components/brand/BrandMark";
import { EMAIL, PHONE } from "@/lib/contact";

type FooterLink = { label: string; href: string };

// Owner, 2026-12-29: the footer links only group tours, private tours, shuttles and contact
// (plus the legal links).
const GROUPS: { heading: string; links: FooterLink[] }[] = [
  {
    heading: "Tours",
    links: [
      { label: "Group tours", href: "/shared-tours" },
      { label: "Private tours", href: "/private-tours" },
      { label: "Lake shuttles", href: "/shuttles" },
    ],
  },
  {
    heading: "Help",
    links: [
      { label: "Contact us", href: "/contact-us" },
      { label: "Send an enquiry", href: "/contact-us#enquiry" },
      { label: "Cancellation policy", href: "/privacy-policy-frost-peak" },
    ],
  },
];

// Booking & Cancellation Policy, per kind of booking (lib/policy.ts).
const PROMISES = [
  "Free cancellation up to 24h before group tours and shuttles, 72h before private tours",
  "Parks Canada licensed commercial operator",
  "Pickup in Banff and Canmore",
];

const LEGAL: FooterLink[] = [
  { label: "Terms", href: "/terms-and-conditions" },
  { label: "Privacy", href: "/privacy-policy" },
  { label: "Cancellation policy", href: "/privacy-policy-frost-peak" },
];

// Live-site profiles. Brand marks as 24×24 paths (lucide no longer ships them).
const SOCIALS = [
  {
    name: "Instagram",
    href: "https://www.instagram.com/frost_peak/",
    path: "M12 2.2c3.2 0 3.6 0 4.8.1 3.3.1 4.8 1.7 4.9 4.9.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 3.2-1.7 4.8-4.9 4.9-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-3.3-.1-4.8-1.7-4.9-4.9C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8C2.4 3.9 3.9 2.4 7.2 2.3 8.4 2.2 8.8 2.2 12 2.2zm0 4.6a5.2 5.2 0 1 0 0 10.4 5.2 5.2 0 0 0 0-10.4zm0 8.6a3.4 3.4 0 1 1 0-6.8 3.4 3.4 0 0 1 0 6.8zm5.4-9.9a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4z",
  },
  {
    name: "Facebook",
    href: "https://www.facebook.com/frostpeaktours/",
    path: "M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.3v7A10 10 0 0 0 22 12z",
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/company/frost-peak/",
    path: "M20.4 20.5h-3.6v-5.6c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9v5.7H9.4V9h3.4v1.6h.1c.5-.9 1.6-1.8 3.4-1.8 3.6 0 4.3 2.4 4.3 5.5v6.2zM5.3 7.4a2.1 2.1 0 1 1 0-4.2 2.1 2.1 0 0 1 0 4.2zm1.8 13.1H3.5V9h3.6v11.5zM22.2 0H1.8C.8 0 0 .8 0 1.7v20.6c0 .9.8 1.7 1.8 1.7h20.4c1 0 1.8-.8 1.8-1.7V1.7C24 .8 23.2 0 22.2 0z",
  },
];

/** Current time in Canmore (Mountain Time), so visitors abroad know when they're calling. */
function CanmoreTime() {
  const [now, setNow] = useState<string | null>(null);
  useEffect(() => {
    const fmt = () =>
      new Date().toLocaleTimeString("en-CA", { hour: "numeric", minute: "2-digit", timeZone: "America/Edmonton" });
    setNow(fmt());
    const t = window.setInterval(() => setNow(fmt()), 30_000);
    return () => window.clearInterval(t);
  }, []);
  return (
    <p className="inline-flex items-center gap-2 text-base font-light text-white">
      <span className="relative flex h-2 w-2" aria-hidden="true">
        <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60 motion-safe:animate-ping" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
      </span>
      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
      {now ? `${now} in Canmore` : "Canmore, Alberta"}
    </p>
  );
}

// Task pages (checkout, sign-in, account, staff) keep a quiet footer.
const TASK_PAGES = /^\/(book|login|register|account|admin|track\/|partners\/(login|dashboard)|booking\/)/;

export function SiteFooter() {
  const year = new Date().getFullYear();
  const pathname = usePathname() ?? "";
  const task = TASK_PAGES.test(pathname);
  const toTop = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    document.querySelector<HTMLElement>("a, button")?.focus({ preventScroll: true });
  };

  return (
    <div className="bg-[#101c26] text-white">
      {/* 1. Talk band */}
      {!task && (
        <section aria-labelledby="footer-talk" className="border-b border-white/10">
          <div className="mx-auto grid max-w-7xl gap-10 px-page py-14 sm:py-16 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,2fr)] lg:items-end">
            <div>
              <p className="text-[11px] uppercase tracking-[0.3em] text-white/55">Questions before you book?</p>
              <h2 id="footer-talk" className="gs-h2 mt-3 text-white">Talk to a local</h2>
              <p className="mt-3 max-w-sm text-sm font-light leading-relaxed text-white/70">Our team lives in Canmore and answers every message, usually within a day.</p>
            </div>
            <ul className="grid gap-px bg-white/10 sm:grid-cols-3">
              <li className="bg-[#101c26] p-5 sm:px-6">
                <p className="flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-white/55"><Phone className="h-3.5 w-3.5" aria-hidden="true" />Call</p>
                <a href={PHONE.href} className="mt-2 block text-base font-light text-white hover:underline hover:underline-offset-4">{PHONE.label}</a>
              </li>
              <li className="bg-[#101c26] p-5 sm:px-6">
                <p className="flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-white/55"><Mail className="h-3.5 w-3.5" aria-hidden="true" />Email</p>
                <a href={`mailto:${EMAIL}`} className="mt-2 block break-all text-base font-light text-white hover:underline hover:underline-offset-4">{EMAIL}</a>
              </li>
              <li className="bg-[#101c26] p-5 sm:px-6">
                <p className="flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-white/55"><Clock className="h-3.5 w-3.5" aria-hidden="true" />Local time</p>
                <div className="mt-2"><CanmoreTime /></div>
              </li>
            </ul>
          </div>
        </section>
      )}

      {/* 2. Main */}
      <div className="mx-auto grid max-w-7xl gap-12 px-page py-14 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.6fr)_repeat(3,minmax(0,1fr))]">
        <div className="max-w-sm sm:col-span-2 lg:col-span-1">
          <Link href="/" aria-label="Frost Peak home" className="inline-flex items-center gap-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
            <BrandMark size={40} variant="white" alt="" />
            <span className="flex flex-col leading-none" aria-hidden="true">
              <span className="text-[17px] font-medium uppercase tracking-[0.32em]">Frost Peak</span>
              <span className="mt-1.5 text-[10px] font-light uppercase tracking-[0.36em] text-white/60">Canadian Rockies</span>
            </span>
          </Link>
          <p className="mt-6 text-sm font-light leading-relaxed text-white/70">
            Group, private and shuttle days in Banff, Yoho and along the Icefields Parkway, from Canmore.
          </p>
        </div>
        {GROUPS.map((g) => (
          <nav key={g.heading} aria-label={g.heading}>
            <h2 className="text-[11px] uppercase tracking-[0.3em] text-white/55">{g.heading}</h2>
            <ul className="mt-4 space-y-2.5">
              {g.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm font-light text-white/85 hover:text-white hover:underline hover:underline-offset-4">{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <div>
          <h2 className="text-[11px] uppercase tracking-[0.3em] text-white/55">Follow</h2>
          <ul className="mt-4 space-y-2.5">
            {SOCIALS.map((s) => (
              <li key={s.name}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-light text-white/85 hover:text-white hover:underline hover:underline-offset-4">
                  {s.name}
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* 3. Promises */}
      <div className="mx-auto max-w-7xl px-page">
        <ul className="flex flex-col gap-2 border-t border-white/10 py-6 text-xs leading-relaxed text-white/60 sm:flex-row sm:flex-wrap sm:gap-x-6" aria-label="Booking with Frost Peak">
          {PROMISES.map((t) => (
            <li key={t} className="flex items-center gap-2">
              <span className="h-1 w-1 shrink-0 rounded-full bg-white/40" aria-hidden="true" />
              {t}
            </li>
          ))}
        </ul>
      </div>

      {/* 4. Bottom bar */}
      <div className="mx-auto flex max-w-7xl flex-col gap-4 border-t border-white/10 px-page pb-[calc(6.5rem+var(--vc-bottom-bar-h,0px))] pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-white/60">© {year} Frost Peak Tours Ltd. · Prices in CAD</p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
            {LEGAL.map((link) => (
              <li key={link.label}>
                <Link href={link.href} className="text-white/70 hover:text-white hover:underline hover:underline-offset-4">{link.label}</Link>
              </li>
            ))}
          </ul>
          <button type="button" onClick={toTop} className="inline-flex h-9 items-center gap-2 border border-white/20 px-3.5 text-[11px] uppercase tracking-[0.16em] text-white/80 transition-colors hover:border-white/50 hover:text-white">
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            Top
          </button>
        </div>
      </div>
    </div>
  );
}
