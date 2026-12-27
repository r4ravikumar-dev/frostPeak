import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

/**
 * Home: one full-width cinematic panel per way to travel (Group Tours, Private Tours, Shuttles),
 * each with a short line, its "from" price and two actions: book, or ask us.
 */
export type HomeCollection = {
  id: string;
  eyebrow: string;
  title: string;
  line: string;
  /** Already formatted, e.g. "From CAD $220 per person". */
  price: string;
  facts: string[];
  href: string;
  bookLabel: string;
  enquireHref: string;
  image: { src: string; alt: string; position?: string };
};

export function HomeCollections({ items }: { items: HomeCollection[] }) {
  return (
    <section id="experiences" aria-labelledby="collections-heading" className="scroll-mt-24 bg-white">
      <div className="mx-auto max-w-4xl px-page pb-14 pt-20 text-center sm:pb-16 sm:pt-28">
        <p className="text-[11px] uppercase tracking-[0.3em] text-obsidian-900/60">Ways to travel</p>
        <h2 id="collections-heading" className="mt-4 font-serif text-[clamp(2rem,4.5vw,3.5rem)] font-light leading-[1.08] text-obsidian-900">
          Three ways to see the Rockies
        </h2>
        <p className="mx-auto mt-5 max-w-2xl text-base font-light leading-relaxed text-obsidian-900/70 sm:text-lg">
          Join a small group, take your own vehicle and guide, or ride our lake shuttle. Every way starts with a hotel
          pickup and ends with the views people cross the world for.
        </p>
      </div>

      <div className="space-y-2 sm:space-y-3">
        {items.map((item, i) => {
          const right = i % 2 === 1;
          return (
            <article
              key={item.id}
              aria-labelledby={`collection-${item.id}`}
              className="relative isolate flex min-h-[88vh] items-end overflow-hidden bg-obsidian-950 text-white sm:min-h-[92vh]"
            >
              <Image
                src={item.image.src}
                alt={item.image.alt}
                fill
                sizes="100vw"
                quality={85}
                style={{ objectPosition: item.image.position ?? "50% 50%" }}
                className="-z-10 object-cover"
              />
              <div
                className={`pointer-events-none absolute inset-0 -z-10 ${
                  right ? "bg-gradient-to-l" : "bg-gradient-to-r"
                } from-obsidian-950/70 via-obsidian-950/25 to-transparent`}
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-gradient-to-t from-obsidian-950/70 to-transparent" />

              <div className={`mx-auto flex w-full max-w-7xl px-page pb-14 sm:pb-20 ${right ? "sm:justify-end" : ""}`}>
                <div className="max-w-xl" data-reveal>
                  <p className="text-[11px] uppercase tracking-[0.3em] text-white/80">
                    {String(i + 1).padStart(2, "0")} &middot; {item.eyebrow}
                  </p>
                  <h3 id={`collection-${item.id}`} className="mt-4 font-serif text-[clamp(2.5rem,5.5vw,4.5rem)] font-light leading-[1.02] text-white">
                    {item.title}
                  </h3>
                  <p className="mt-5 text-base font-light leading-relaxed text-white/85 sm:text-lg">{item.line}</p>
                  <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[11px] uppercase tracking-[0.2em] text-white/80">
                    {item.facts.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                  <p className="mt-6 border-t border-white/25 pt-5 font-serif text-xl font-light text-white">{item.price}</p>
                  <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                    <Link
                      href={item.href}
                      className="inline-flex h-12 items-center justify-center gap-2 bg-white px-8 text-xs uppercase tracking-[0.22em] text-obsidian-900 transition-colors hover:bg-alabaster"
                    >
                      {item.bookLabel}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <Link
                      href={item.enquireHref}
                      className="inline-flex h-12 items-center justify-center border border-white/70 px-8 text-xs uppercase tracking-[0.22em] text-white transition-colors hover:bg-white/10"
                    >
                      Enquire
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
