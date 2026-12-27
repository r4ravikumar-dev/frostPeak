import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

/**
 * Home: one calm editorial row per way to travel (Group Tours, Private Tours, Shuttles).
 * Text on white on one side; on the other a photo laid over a larger backdrop photo. Rows alternate sides.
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
  /** The larger photo behind the main one. */
  backdrop: { src: string; position?: string };
};

export function HomeCollections({ items }: { items: HomeCollection[] }) {
  return (
    <section id="experiences" aria-labelledby="collections-heading" className="scroll-mt-24 bg-white">
      <div className="mx-auto max-w-4xl px-page pb-6 pt-20 text-center sm:pt-28">
        <p className="text-[11px] uppercase tracking-[0.3em] text-obsidian-900/60">Ways to travel</p>
        <h2
          id="collections-heading"
          className="mt-4 font-sans text-[clamp(1.9rem,4vw,3.25rem)] font-light uppercase leading-[1.1] tracking-[0.05em] text-obsidian-900"
        >
          Three ways to see the Rockies
        </h2>
        <p className="mx-auto mt-5 max-w-2xl text-base font-light leading-relaxed text-obsidian-900/70 sm:text-lg">
          Join a small group, take your own vehicle and guide, or ride our lake shuttle. Every way starts with a hotel
          pickup and ends with the views people cross the world for.
        </p>
      </div>

      <div>
        {items.map((item, i) => {
          const flip = i % 2 === 1;
          return (
            <article
              key={item.id}
              aria-labelledby={`collection-${item.id}`}
              className="mx-auto grid max-w-7xl items-center gap-12 px-page py-16 sm:py-24 lg:grid-cols-12 lg:gap-10"
            >
              {/* Text */}
              <div data-reveal className={`lg:col-span-5 ${flip ? "lg:order-2 lg:col-start-8 lg:pl-6" : "lg:pr-6"}`}>
                <p className="text-[11px] uppercase tracking-[0.3em] text-obsidian-900/55">
                  {String(i + 1).padStart(2, "0")} &middot; {item.eyebrow}
                </p>
                <h3
                  id={`collection-${item.id}`}
                  className="mt-5 font-sans text-[clamp(2rem,3.6vw,3rem)] font-light uppercase leading-[1.08] tracking-[0.04em] text-obsidian-900"
                >
                  {item.title}
                </h3>
                <p className="mt-6 text-lg font-light leading-[1.7] text-obsidian-900/80">{item.line}</p>
                <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[11px] uppercase tracking-[0.2em] text-obsidian-900/55">
                  {item.facts.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
                <p className="mt-6 text-base font-light text-obsidian-900">{item.price}</p>
                <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
                  <Link
                    href={item.href}
                    className="inline-flex h-14 items-center justify-center border border-obsidian-900 px-9 text-base font-light text-obsidian-900 transition-colors hover:bg-obsidian-900 hover:text-white"
                  >
                    {item.bookLabel}
                  </Link>
                  <Link
                    href={item.enquireHref}
                    className="group inline-flex items-center gap-2 text-base font-light text-obsidian-900/80 underline-offset-8 hover:text-obsidian-900 hover:underline"
                  >
                    Enquire
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              {/* Photo over a larger backdrop photo */}
              <div className={`lg:col-span-7 ${flip ? "lg:order-1 lg:col-start-1" : ""}`}>
                <div className="relative aspect-[6/5] lg:aspect-[7/6]">
                  <div className={`absolute inset-y-0 w-[62%] overflow-hidden bg-obsidian-100 ${flip ? "left-0" : "right-0"}`}>
                    <Image
                      src={item.backdrop.src}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 34vw, 62vw"
                      quality={75}
                      style={{ objectPosition: item.backdrop.position ?? "50% 50%" }}
                      className="object-cover"
                    />
                  </div>
                  <div
                    className={`absolute top-[9%] aspect-[7/6] w-[80%] overflow-hidden bg-obsidian-100 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.45)] ${
                      flip ? "right-[4%]" : "left-0"
                    }`}
                  >
                    <Image
                      src={item.image.src}
                      alt={item.image.alt}
                      fill
                      sizes="(min-width: 1024px) 46vw, 80vw"
                      quality={85}
                      style={{ objectPosition: item.image.position ?? "50% 50%" }}
                      className="object-cover"
                    />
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
