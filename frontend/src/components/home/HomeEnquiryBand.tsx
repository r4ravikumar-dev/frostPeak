import Image from "next/image";
import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import { EMAIL, PHONE } from "@/lib/contact";

/** Closing band on the home page: book, or talk to a person. */
export function HomeEnquiryBand() {
  return (
    <section aria-labelledby="enquiry-band-heading" className="relative isolate overflow-hidden bg-obsidian-950 text-white">
      <Image src="/media/photos/lake-louise-sunrise.webp" alt="" fill sizes="100vw" className="-z-10 object-cover opacity-60" />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-obsidian-950/45" />
      <div className="mx-auto flex max-w-4xl flex-col items-center px-page py-24 text-center sm:py-32">
        <p className="text-[11px] uppercase tracking-[0.3em] text-white/80">Plan your day</p>
        <h2 id="enquiry-band-heading" className="gs-h2 mt-4 text-white">
          Pick a date, or tell us your plans
        </h2>
        <p className="mt-5 max-w-2xl text-base font-light leading-relaxed text-white/85 sm:text-lg">
          Every tour books online in a few minutes. For a bigger group, another time or a few days in a row, send us a note and we&rsquo;ll plan it with you.
        </p>
        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/#experiences"
            className="inline-flex h-12 min-w-[12rem] items-center justify-center bg-white px-8 gs-btn text-obsidian-900 transition-colors hover:bg-alabaster"
          >
            Book a tour
          </Link>
          <Link
            href="/contact-us#enquiry"
            className="inline-flex h-12 min-w-[12rem] items-center justify-center border border-white/70 px-8 gs-btn text-white transition-colors hover:bg-white/10"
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
