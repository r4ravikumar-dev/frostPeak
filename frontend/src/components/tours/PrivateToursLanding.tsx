"use client";

// Private Tours landing page, crafted from the owner's design and content specification (pages 27–35).
// Features:
// - "YOUR PEOPLE. YOUR PACE." hero with 4 key trust chips and airport transfer note
// - "A Journey That Fits" intro with the 4 updated company statistics (6 Private Options, 1–4 Days, Doorstep Pickup, 15,000+ Guests Guided)
// - 6-card private journey grid adhering to the exact card specification (Duration, Transport, Suggested Stay, Pickup, Activities, Airport transfers, Accommodation, Live CAD price, "View Itinerary →" CTA)
// - 6th card dedicated to sister company Banff Elite ("Plan with Banff Elite ↗")
// - 4 core private benefits
// - Guest reviews slider
// - "Good to know / Your Questions, Answered" 12-question FAQ
// - "Other Ways to Explore"
// - Closing call to action with verified contact details

import { TourLineup } from "@/components/tours/TourLineup";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Car,
  ChevronRight,
  Compass,
  Info,
  Mail,
  MapPin,
  Phone,
  Shield,
  Sparkles,
  Star,
} from "lucide-react";
import { SectionHeading } from "@/components/home/SectionHeading";
import { ReviewSlider, type SliderReview } from "@/components/reviews/ReviewSlider";
import { FaqBrowser } from "@/components/faq/FaqBrowser";
import { MediaCard } from "@/components/cards/MediaCard";
import { PrivateTourCard } from "@/components/tours/PrivateTourCard";
import { approvedReviewsFor } from "@/lib/reviews/tripadvisorReviews";
import { fromPrice } from "@/lib/tours";
import type { TourWithAvailability } from "@/lib/api/types";
import {
  PRIVATE_BENEFITS,
  PRIVATE_CLOSING,
  PRIVATE_FAQS,
  PRIVATE_HERO,
  PRIVATE_INTRO,
  PRIVATE_OPTIONS,
  PRIVATE_OTHER_WAYS,
  type PrivateTourOption,
} from "@/lib/privateTours";

/** Day tours only: multi-day packages and the partner company's custom trips are not offered (owner, 2026-12-29). */
const DAY_TOUR_IDS = ["banff-yoho-private", "columbia-icefield-private"];

export function PrivateToursLanding({
  tours,
  reviews = [],
}: {
  tours: TourWithAvailability[];
  reviews?: SliderReview[];
}) {
  // Live reviews, then the owner-approved Tripadvisor reviews: private tours first, then the
  // shared ones (each card names its tour), so the slider has enough to show (owner, 2026-11-18).
  const privateReviews = [...reviews, ...approvedReviewsFor("private")];

  // Day tours show what checkout charges (their live departures); the packages, booked on request,
  // show the doc's per-day price (lib/privateTours.ts).
  const livePrice = (slug: string) => {
    const match = tours.find((t) => t.slug === slug);
    return match ? fromPrice(match) : 0;
  };
  const getPrice = (opt: PrivateTourOption) => {
    if (opt.isCustomPartner) return 0;
    if (opt.slug && livePrice(opt.slug) > 0) return livePrice(opt.slug);
    return opt.priceFrom;
  };

  return (
    <div className="min-h-screen bg-obsidian-50 text-obsidian-900">
      {/* 1 · Hero Section */}
      <section
        data-nav-hero
        aria-label="Private tours hero"
        className="relative isolate flex min-h-[38rem] flex-col justify-end overflow-hidden bg-obsidian-950 text-white sm:min-h-[44rem] lg:min-h-[84vh]"
      >
        <div className="absolute inset-0 -z-10">
          <Image
            src="/media/photos/bow-lake-dock-sunrise.webp"
            alt="Private Canadian Rockies tour with Frost Peak"
            fill
            priority
            sizes="100vw"
            className="object-cover"
            data-parallax="10"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ocean-950 via-ocean-950/55 to-ocean-950/20" />
          <div className="absolute inset-0 bg-gradient-to-r from-ocean-950/60 to-transparent" />
        </div>

        <div
          className="mx-auto flex w-full max-w-7xl flex-1 flex-col items-center justify-center px-page pb-14 pt-[calc(var(--vc-nav-open-h,100px)+2rem)] text-center"
          data-scroll-fade
        >
          <nav aria-label="Breadcrumb" className="mb-5">
            <ol className="flex items-center justify-center gap-1.5 text-sm text-slate-200">
              <li>
                <Link href="/" className="hover:text-white hover:underline">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="h-3.5 w-3.5" />
              </li>
              <li aria-current="page" className="text-white">
                Private tours
              </li>
            </ol>
          </nav>

          <p className="mb-4 inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-none border border-white/20 bg-white/10 px-4 py-1.5 text-xs text-white backdrop-blur-md sm:text-sm motion-safe:animate-[fadeUp_700ms_ease-out]">
            <span className="flex items-center gap-0.5 text-summit-300" aria-label="Five stars">
              {Array.from({ length: 5 }, (_, i) => (
                <Star key={i} className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              ))}
            </span>
            {PRIVATE_HERO.reviews}
          </p>

          <h1 className="mx-auto max-w-4xl text-balance font-serif text-[clamp(2.25rem,8vw,4.5rem)] font-light leading-[1.05] tracking-tight text-white motion-safe:animate-[fadeUp_900ms_ease-out]">
            {PRIVATE_HERO.title}
          </h1>
          <p className="mt-4 text-xs uppercase tracking-[0.3em] text-summit-200 sm:text-sm motion-safe:animate-[fadeUp_1000ms_ease-out]">
            {PRIVATE_HERO.kicker}
          </p>
          <p className="mx-auto mt-4 max-w-2xl text-base font-light leading-relaxed text-slate-100 sm:text-lg motion-safe:animate-[fadeUp_1100ms_ease-out]">
            {PRIVATE_HERO.lede}
          </p>

          <Link
            href="#private-tours"
            className="golden-summit-btn mt-8 inline-flex h-12 items-center gap-2 rounded-none px-8 motion-safe:animate-[fadeUp_1300ms_ease-out]"
          >
            {PRIVATE_HERO.cta}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>

          <p className="mt-4 text-xs tracking-wider text-summit-200/90 sm:text-sm">
            {PRIVATE_HERO.note}
          </p>
        </div>

        {/* 4 Feature Trust Chips */}
        <div className="border-t border-white/10 bg-obsidian-950/40 backdrop-blur-md">
          <ul
            aria-label="Private tour inclusions"
            className="vc-rail mx-auto flex max-w-7xl snap-x snap-mandatory gap-3 overflow-x-auto px-page py-4 lg:grid lg:grid-cols-4 lg:gap-6 lg:overflow-visible lg:py-5"
          >
            {PRIVATE_HERO.chips.map((chip, i) => {
              const icons = [Car, MapPin, Sparkles, Shield];
              const Icon = icons[i] || Compass;
              return (
                <li
                  key={chip}
                  className="flex shrink-0 snap-start items-center gap-3 rounded-none border border-white/15 bg-white/[0.06] py-2 pl-2 pr-4 lg:border-0 lg:bg-transparent lg:p-0"
                >
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-none border border-white/15 bg-white/[0.06] text-summit-200">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="text-sm font-medium leading-snug text-white lg:text-base">{chip}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <TourLineup kind="private" />

      {/* 2 · Intro: A Journey That Fits & Statistics Strip */}
      <section aria-labelledby="intro-heading" className="border-b border-obsidian-900/10 bg-alabaster">
        <div className="mx-auto grid max-w-7xl gap-8 px-page py-12 sm:py-16 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-center lg:gap-16">
          <div data-reveal>
            <p className="mb-2 text-xs uppercase tracking-[0.26em] text-obsidian-700 font-medium">Tailored exploration</p>
            <h2 id="intro-heading" className="text-balance font-serif text-3xl font-light leading-[1.1] tracking-tight text-obsidian-900 sm:text-4xl">
              {PRIVATE_INTRO.title}
            </h2>
            <p className="mt-4 text-lg font-light leading-relaxed text-slate-700">{PRIVATE_INTRO.body1}</p>
            <p className="mt-3 text-base font-light leading-relaxed text-slate-600">{PRIVATE_INTRO.body2}</p>
            <p className="mt-4 flex items-start gap-2 rounded-none border border-obsidian-900/12 bg-white p-3 text-xs text-slate-600">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-obsidian-700" aria-hidden="true" />
              <span>{PRIVATE_INTRO.optionalNotice}</span>
            </p>
          </div>

          <dl className="grid grid-cols-2 justify-items-center gap-x-6 gap-y-8 sm:grid-cols-4 lg:grid-cols-2" data-stagger>
            {PRIVATE_INTRO.stats.map((s) => (
              <div
                key={s.label}
                className="flex flex-col-reverse items-center justify-end text-center p-4 rounded-none bg-white border border-obsidian-900/12 w-full"
              >
                <dt className="mt-2 text-xs sm:text-sm text-slate-600 font-light">{s.label}</dt>
                <dd className="font-serif text-3xl sm:text-4xl font-light tabular-nums text-obsidian-900 tracking-tight">{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* 3 · The 6 Private Options Grid */}
      <section id="private-tours" aria-labelledby="options-heading" className="scroll-mt-24 bg-white text-obsidian-900 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-page">
          <SectionHeading
            id="options-heading"
            eyebrow="PRIVATE DAY TOURS"
            title="Find Your Private Rockies Journey"
            intro="A day of discovery with your own guide, private vehicle and doorstep pickup. Select optional activities at checkout."
           
          />

          <ul className="mt-12 grid items-stretch gap-6 md:grid-cols-2 lg:mx-auto lg:max-w-5xl" data-stagger>
            {PRIVATE_OPTIONS.filter((opt) => DAY_TOUR_IDS.includes(opt.id)).map((opt) => {
              const price = getPrice(opt);
              return (
                <li key={opt.id} className="flex">
                  <PrivateTourCard option={opt} calculatedPrice={price} />
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* 4 · Four Benefits */}
      <section aria-label="Why choose a private tour" className="border-b border-obsidian-900/10 bg-alabaster-200">
        <div className="mx-auto max-w-7xl px-page py-16 sm:py-20">
          <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4" data-stagger>
            {PRIVATE_BENEFITS.map((b) => (
              <li key={b.title} className="flex flex-col items-center text-center">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-none border border-obsidian-900/15 bg-white text-obsidian-900">
                  <Shield className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-serif text-lg font-normal text-obsidian-900">{b.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{b.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 5 · Reviews */}
      {privateReviews.length > 0 && (
        <section aria-labelledby="reviews-heading" className="overflow-hidden py-16 sm:py-20 bg-alabaster">
          <div className="mx-auto max-w-7xl px-page">
            <SectionHeading
              id="reviews-heading"
              eyebrow="Guest reviews"
              title="Stories from Our Guests"
              intro="Real reviews from travellers who explored the Canadian Rockies with our driver-guides, on private and small-group tours."
            />
            <ReviewSlider reviews={privateReviews} />
          </div>
        </section>
      )}

      {/* 6 · FAQ Section */}
      <section aria-labelledby="faq-heading" className="border-t border-obsidian-900/10 bg-alabaster-50 py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 px-page lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-16">
          <div data-reveal className="lg:sticky lg:top-[calc(var(--vc-header-h,80px)+32px)] lg:self-start">
            <p className="mb-3 text-xs uppercase tracking-[0.26em] text-obsidian-700 font-medium">GOOD TO KNOW</p>
            <h2 id="faq-heading" className="font-serif text-3xl font-light tracking-tight text-obsidian-900 sm:text-4xl">
              Your Questions, Answered
            </h2>
            <p className="mt-4 max-w-sm text-base leading-relaxed text-slate-600">
              From doorstep pickup to optional activities and airport transfers, here’s what to know before booking your private Rockies experience.
            </p>
            <Link
              href="/contact-us"
              className="mt-6 inline-flex h-11 items-center gap-2 rounded-none border border-obsidian-900/20 bg-white px-6 text-xs uppercase tracking-[0.14em] font-medium text-obsidian-900 transition-colors hover:bg-alabaster"
            >
              Contact Our Team <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <FaqBrowser compact topics={[]} items={PRIVATE_FAQS.map((f) => ({ ...f, topic: "" }))} />
        </div>
      </section>

      {/* 7 · Other Ways to Explore */}
      <section aria-labelledby="others-heading" className="py-16 sm:py-24 bg-alabaster border-t border-obsidian-900/10">
        {/* Full width (owner, 2026-11-11): the cards fill the row, one column per card (it had 3 cards in 4 columns). */}
        <div className="mx-auto max-w-[110rem] px-page">
          <SectionHeading id="others-heading" eyebrow="KEEP EXPLORING" title="Other Ways to Explore" />
          <ul className={`mt-10 grid gap-5 sm:grid-cols-2 ${PRIVATE_OTHER_WAYS.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`} data-stagger>
            {PRIVATE_OTHER_WAYS.map((o) => (
              <li key={o.key} className="flex">
                <MediaCard
                  href={o.href}
                  image={o.image}
                  aspect="aspect-[3/2]"
                  title={o.title}
                  description={o.description}
                  cta={o.cta}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 34rem"
                />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 8 · Closing Call to Action */}
      <section aria-labelledby="closing-heading" className="bg-white text-obsidian-900">
        <div className="mx-auto flex max-w-4xl flex-col items-center px-page py-16 text-center sm:py-24" data-reveal>
          <p className="mb-3 text-xs uppercase tracking-[0.26em] text-summit-700 font-medium">
            {PRIVATE_CLOSING.eyebrow}
          </p>
          <h2 id="closing-heading" className="text-balance font-serif text-3xl font-light leading-[1.08] tracking-tight text-obsidian-900 sm:text-5xl">
            {PRIVATE_CLOSING.title}
          </h2>
          <p className="mt-5 max-w-2xl text-base sm:text-lg font-light leading-relaxed text-obsidian-900/80">
            {PRIVATE_CLOSING.body}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href={PRIVATE_CLOSING.buttons[0].href}
              className="golden-summit-btn inline-flex h-12 items-center gap-2 rounded-none px-8"
            >
              {PRIVATE_CLOSING.buttons[0].label} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href={PRIVATE_CLOSING.buttons[1].href}
              className="inline-flex h-12 items-center gap-2 rounded-none border border-obsidian-900/30 px-8 text-xs uppercase tracking-[0.16em] text-obsidian-900 transition-colors hover:bg-obsidian-900/[0.04]"
            >
              {PRIVATE_CLOSING.buttons[1].label} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-10 flex flex-col items-center gap-3 text-sm sm:text-base text-obsidian-900/80 sm:flex-row sm:gap-8">
            <a href={PRIVATE_CLOSING.phone.href} className="inline-flex items-center gap-2 hover:text-obsidian-900 transition-colors">
              <Phone className="h-4 w-4 text-summit-700" aria-hidden="true" />
              Call {PRIVATE_CLOSING.phone.label}
            </a>
            <a href={PRIVATE_CLOSING.email.href} className="inline-flex items-center gap-2 hover:text-obsidian-900 transition-colors">
              <Mail className="h-4 w-4 text-summit-700" aria-hidden="true" />
              Email {PRIVATE_CLOSING.email.label}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
