// "Why travellers choose us" (Viator / GetYourGuide reassurance grid on a dark band): a photo
// with one plain fact, six reasons beside it. Copy from the owner's "Update Frost Peak web" doc.

import Image from "next/image";
import { CarFront, ClipboardCheck, HandHeart, MapPin, Receipt, Users } from "lucide-react";

const REASONS = [
  { icon: HandHeart, title: "Passionate Local Guides", body: "Enjoy local stories, insights and a welcoming guide who makes your day memorable." },
  { icon: Users, title: "Small Groups, Personal Attention", body: "Shared tours stay small for a friendly, more personal experience." },
  { icon: CarFront, title: "Your Own Private Tour", body: "Enjoy a dedicated guide and vehicle, with flexibility to shape the day around your interests." },
  { icon: MapPin, title: "Convenient Pickup Options", body: "Depart from Banff or Canmore, with hotel pickup available on selected experiences." },
  { icon: ClipboardCheck, title: "We Handle the Details", body: "Enjoy thoughtfully planned routes and included Moraine Lake transportation on applicable tours." },
  { icon: Receipt, title: "Clear, Upfront Pricing", body: "Understand what's included, optional extras and cancellation terms before you book." },
];

export function WhyTravelersLove() {
  return (
    <section aria-labelledby="why-heading" className="relative overflow-hidden bg-white py-20 text-obsidian-900 sm:py-28">
      <div className="pointer-events-none absolute -right-20 top-1/2 h-[34rem] w-[34rem] -translate-y-1/2 opacity-[0.04]" aria-hidden="true">
        <Image src="/media/brand/emblem-gold.svg" alt="Frost Peak mark" fill sizes="34rem" className="object-contain" />
      </div>

      <div className="relative mx-auto max-w-7xl px-page">
        <div className="mx-auto mb-14 max-w-3xl text-center" data-reveal>
          <p className="mb-3 text-xs uppercase tracking-[0.26em] text-summit-700">Why Frost Peak</p>
          <h2 id="why-heading" className="text-balance font-serif text-3xl font-light leading-[1.08] tracking-tight text-obsidian-900 sm:text-4xl lg:text-5xl">
            Why travellers choose us
          </h2>
          <p className="mt-4 text-lg font-light leading-relaxed text-obsidian-600">Local guides, small groups and the details taken care of.</p>
        </div>

        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-none" data-reveal="clip">
              <div className="relative h-[28rem] sm:h-[34rem]">
                <Image src="/media/site/frost-peak-guide-with-guests.webp" alt="A Frost Peak guide with guests in the Rockies" fill sizes="(max-width: 1024px) 100vw, 40vw" className="object-cover" data-parallax="10" />
                <div className="vc-scrim" aria-hidden="true" />
              </div>
              <p className="fs-keep absolute inset-x-6 bottom-6 text-lg font-light text-white">Small-group, private and shuttle tours, run from Canmore.</p>
            </div>
          </div>

          <ul className="grid gap-4 sm:grid-cols-2 lg:col-span-7" data-stagger>
            {REASONS.map(({ icon: Icon, title, body }) => (
              <li key={title} className="group h-full rounded-none border border-obsidian-900/[0.14] bg-white p-6 transition-colors duration-300 hover:border-summit-300/45">
                <span className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-none border border-obsidian-900/15 text-summit-700 transition-colors group-hover:border-summit-300/50">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <h3 className="font-serif text-lg font-normal text-obsidian-900">{title}</h3>
                <p className="mt-1.5 text-base font-light leading-relaxed text-obsidian-600">{body}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
