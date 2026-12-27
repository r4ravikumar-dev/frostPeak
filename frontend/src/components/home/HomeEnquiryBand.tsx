import Image from "next/image";
import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import { EMAIL, PHONE } from "@/lib/contact";

/** Closing band on the home page: book, or talk to a person. */
export function HomeEnquiryBand() {
  return (
    <section aria-labelledby="enquiry-band-heading" className="relative isolate overflow-hidden bg-obsidian-950 text-white">
      <Image src="/media/photos/lake-louise-chateau-view.webp" alt="" fill sizes="100vw" className="-z-10 object-cover opacity-60" />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-obsidian-950/45" />
      <div className="mx-auto flex max-w-4xl flex-col items-center px-page py-24 text-center sm:py-32">
        <p className="text-[11px] uppercase tracking-[0.3em] text-white/80">Plan with us</p>
        <h2 id="enquiry-band-heading" className="mt-4 font-serif text-[clamp(2rem,4.5vw,3.5rem)] font-light leading-[1.08] text-white">
          Where will your journey take you?
        </h2>
        <p className="mt-5 max-w-2xl text-base font-light leading-relaxed text-white/85 sm:text-lg">
          Book online in a few minutes, or tell us your dates and group and we&rsquo;ll shape the day around you.
        </p>
        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/search"
            className="inline-flex h-12 min-w-[12rem] items-center justify-center bg-white px-8 text-xs uppercase tracking-[0.22em] text-obsidian-900 transition-colors hover:bg-alabaster"
          >
            Book a tour
          </Link>
          <Link
            href="/contact-us#enquiry"
            className="inline-flex h-12 min-w-[12rem] items-center justify-center border border-white/70 px-8 text-xs uppercase tracking-[0.22em] text-white transition-colors hover:bg-white/10"
          >
            Send an enquiry
          </Link>
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-x-8 gap-y-2 text-sm text-white/80">
          <a href={PHONE.href} className="inline-flex items-center gap-2 hover:text-white">
            <Phone className="h-4 w-4" aria-hidden="true" />
            {PHONE.label}
          </a>
          <a href={`mailto:${EMAIL}`} className="inline-flex items-center gap-2 hover:text-white">
            <Mail className="h-4 w-4" aria-hidden="true" />
            {EMAIL}
          </a>
        </div>
      </div>
    </section>
  );
}
