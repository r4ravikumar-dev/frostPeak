"use client";

// Site frame on the Astryx `shell-top-nav` template, in Frost Peak's own layout (2026-12-30):
//   left    the Frost Peak mark and name, linking home
//   1024px+ Group tours, Private tours, Lake shuttles beside it, and Contact on the right
//   right   My trips (icon), a Book now button, and below 1024px the Menu button (SiteMenu)
//   all widths: footer columns reflow through Grid minWidth; page margin from px-page

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { AppShell } from "@astryxdesign/core/AppShell";
import Link from "next/link";
import * as stylex from "@stylexjs/stylex";
import { TopNav } from "@astryxdesign/core/TopNav";
import { User } from "lucide-react";
import { BrandMark } from "@/components/brand/BrandMark";
import { isHeroPath } from "@/lib/heroPages";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { SiteMenu } from "@/components/layout/SiteMenu";
import { GlobalVoiceAssistantDrawer } from "@/components/voice/GlobalVoiceAssistantDrawer";
import { MotionRuntime } from "@/components/motion/MotionRuntime";
import { ReferralLinkKeeper } from "@/components/affiliate/ReferralLinkKeeper";
import { PortalFrame, portalKindFor } from "@/components/layout/PortalFrame";

const BOOK_HREF = "/#experiences";
/** Shown beside Menu on wide screens. */
const PRIMARY_LINKS = [
  { label: "Group tours", href: "/shared-tours" },
  { label: "Private tours", href: "/private-tours" },
  { label: "Lake shuttles", href: "/shuttles" },
];

// The logo is centred over the whole bar (Bentley style), so the bar is its positioning context.
// Side padding: 16px on phones and tablets, 36px from 1024px (desktop). The bar's contents stop
// at 1600px and stay centred on wider screens, so Menu and Book tours never drift to the far edges
// (the header background still spans the window).
const styles = stylex.create({
  nav: {
    position: "relative",
    width: "100%",
    maxWidth: 1600,
    marginInline: "auto",
    paddingInline: {
      default: 16,
      "@media (min-width: 1024px)": 36,
    },
  },
});

export function SiteFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isHeroPage = isHeroPath(pathname);
  const isConcierge = pathname === "/concierge" || pathname?.startsWith("/concierge/");

  // Lock document and body overflow on concierge to enforce full 100vh app shell without page-level scrollbars
  useEffect(() => {
    if (isConcierge) {
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
      return () => {
        document.documentElement.style.overflow = "";
        document.body.style.overflow = "";
      };
    }
  }, [isConcierge]);

  // A hero page whose hero didn't render (a 404 under /destinations/…) keeps the solid header.
  useEffect(() => {
    const root = document.documentElement;
    if (isHeroPage && document.querySelector("[data-nav-hero]")) {
      root.setAttribute("data-hero-page", "true");
    } else {
      root.removeAttribute("data-hero-page");
    }
  }, [isHeroPage, pathname]);

  // The header is sticky, so anything scrolled into view under it would be hidden. Reserve its
  // height as scroll padding: focused elements and #anchors then land below the header
  // (WCAG 2.4.11 Focus Not Obscured). Tracks the header as it wraps or resizes.
  useEffect(() => {
    const header = document.querySelector<HTMLElement>(
      ".astryx-app-shell-header",
    );
    if (!header) return;
    const root = document.documentElement;
    const update = () => {
      const height = Math.ceil(header.getBoundingClientRect().height);
      root.style.scrollPaddingTop = `${height + 92}px`; // header + 16px gap + a sticky in-page bar
      root.style.setProperty("--vc-header-h", `${height}px`); // offset for sticky in-page bars
    };
    update();
    // Frost the header once the page has scrolled (globals.css: [data-scrolled]). Over a photo hero
    // it stays transparent until the hero has scrolled out from under it, so the photo is never
    // cut by a white band ([data-over-hero] adds a soft scrim for the menu while it is). Then
    // fold the "Frost Peak" name away further down so only the emblem stays centred
    // ([data-nav-compact]). The fold uses two thresholds so it can't flicker at one scroll position,
    // and reads scrollY at most once per frame.
    let frame = 0;
    const sync = () => {
      frame = 0;
      const y = window.scrollY;
      const hero = root.hasAttribute("data-hero-page")
        ? document.querySelector<HTMLElement>("[data-nav-hero]")
        : null;
      const heroEnd = hero
        ? hero.getBoundingClientRect().bottom + y - header.getBoundingClientRect().height
        : 8;
      root.toggleAttribute("data-scrolled", y > heroEnd);
      root.toggleAttribute("data-over-hero", !!hero && y > 8 && y <= heroEnd);
      // The bar keeps its height as it folds (globals.css .vc-nav-spacer), so the page can't
      // move under the thresholds and unfold it again.
      if (y > 160) root.setAttribute("data-nav-compact", "");
      else if (y < 40) root.removeAttribute("data-nav-compact");
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(sync);
    };
    sync();
    window.addEventListener("scroll", onScroll, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(header);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
      root.removeAttribute("data-nav-compact");
      root.removeAttribute("data-over-hero");
      root.style.scrollPaddingTop = "";
    };
  }, [pathname]);

  // Smooth-scroll to the "Choose How You See the Rockies" section when navigating to /#experiences
  useEffect(() => {
    if (typeof window === "undefined") return;
    const scrollOnHash = () => {
      if (
        window.location.hash === "#experiences" ||
        window.location.hash === "#choose-how-you-see-the-rockies"
      ) {
        const el =
          document.getElementById("experiences") ??
          document.getElementById("choose-how-you-see-the-rockies");
        if (el) {
          window.setTimeout(() => {
            el.scrollIntoView({ behavior: "smooth" });
          }, 80);
        }
      }
    };
    scrollOnHash();
    window.addEventListener("hashchange", scrollOnHash);
    return () => window.removeEventListener("hashchange", scrollOnHash);
  }, [pathname]);

  const handleBookClick = (e: React.MouseEvent<HTMLElement>) => {
    if (pathname === "/") {
      const el =
        document.getElementById("experiences") ??
        document.getElementById("choose-how-you-see-the-rockies");
      if (el) {
        e.preventDefault();
        el.scrollIntoView({ behavior: "smooth" });
        if (window.location.hash !== "#experiences") {
          window.history.pushState(null, "", "/#experiences");
        }
      }
    }
  };

  // The SEO portal (/seo, /seo/*) is a staff workspace with its own frame: no public header,
  // footer, announcement or concierge there. Every other route renders exactly as before.
  if (pathname === "/seo" || pathname?.startsWith("/seo/")) return <>{children}</>;
  // The affiliate portal (/affiliate, /affiliate/*) is an independent B2B affiliate marketing portal.
  // It has its own dedicated AffiliateHeader and partner navigation, completely independent from admin.
  if (pathname === "/affiliate" || pathname?.startsWith("/affiliate/")) return <>{children}</>;
  // The admin portal gets its own frame, so nothing in it leads to the public site.
  const portal = portalKindFor(pathname);
  if (portal) return <PortalFrame kind={portal}>{children}</PortalFrame>;

  return (
    <>
      {/* Above the sticky header, so it scrolls away instead of staying pinned (AnnouncementBar). */}
      {!isConcierge && <AnnouncementBar />}
      <AppShell
        height={isConcierge ? "fill" : "auto"}
        className={isConcierge ? "h-[100dvh] max-h-[100dvh] overflow-hidden" : undefined}
        variant="section"
        contentPadding={0}
        topNav={
          <TopNav
            label="Frost Peak main navigation"
            xstyle={styles.nav}
            heading={
              <>
                {/* Frost Peak's own bar (2026-12-30): brand on the left, the ways to travel beside it
                  from 1024px, Contact / My trips / Book now / Menu on the right. */}
                <Link
                  href="/"
                  aria-label="Frost Peak home"
                  className="fp-brand inline-flex items-center gap-3 rounded-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-obsidian-900"
                >
                  <span className="vc-brandmark-dark inline-flex items-center">
                    <BrandMark size={36} variant="dark" alt="" />
                  </span>
                  <span className="vc-brandmark-white hidden items-center">
                    <BrandMark size={36} variant="white" alt="" />
                  </span>
                  <span className="flex flex-col leading-none" aria-hidden="true">
                    <span className="fp-brand-name">Frost Peak</span>
                    <span className="fp-brand-sub">Canadian Rockies</span>
                  </span>
                </Link>
                {/* Holds the bar at its open height (globals.css: .vc-nav-spacer). */}
                <span className="vc-nav-spacer" aria-hidden="true" />
                <nav aria-label="Main sections" className="ml-10 hidden items-center gap-8 lg:flex">
                  {PRIMARY_LINKS.map((l) => {
                    const on = pathname === l.href || pathname?.startsWith(`${l.href}/`);
                    return (
                      <Link
                        key={l.href}
                        href={l.href}
                        aria-current={on ? "page" : undefined}
                        className={`vc-nav-link inline-flex ${on ? "vc-nav-link-on" : ""}`}
                      >
                        {l.label}
                      </Link>
                    );
                  })}
                </nav>
              </>
            }
            endContent={
              <>
                {/* Phones and tablets: My trips as an icon on the right, where it is easy to reach. */}
              {/* rel="nofollow": a signed-in page that robots.txt blocks (technical audit, 9 Nov 2026). */}
              <Link href="/contact-us" className={`vc-nav-link mr-3 hidden lg:inline-flex ${pathname === "/contact-us" ? "vc-nav-link-on" : ""}`}>
                Contact
              </Link>
              {/* rel="nofollow": a signed-in page that robots.txt blocks (technical audit, 9 Nov 2026). */}
              <Link
                href="/account/trips"
                rel="nofollow"
                aria-label="My trips"
                title="My trips"
                className="vc-trips-mobile inline-flex h-11 w-11 items-center justify-center rounded-none text-obsidian-900 hover:bg-obsidian-900/[0.06] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian-900"
              >
                <User className="h-5 w-5" aria-hidden="true" />
              </Link>
              <Link href={BOOK_HREF} onClick={handleBookClick} className="vc-book-cta ml-2 inline-flex max-sm:hidden">
                Book now
              </Link>
              <span className="ml-1 lg:hidden">
                <SiteMenu />
              </span>
              </>
            }
          />
        }
      >
        {/* Reading progress (CSS scroll timeline; hidden where unsupported) */}
        {!isConcierge && (
          <span
            className="vc-scroll-progress pointer-events-none fixed inset-x-0 top-0 z-[60] hidden h-0.5 origin-left bg-summit-400"
            aria-hidden="true"
          />
        )}
        <MotionRuntime />
        <ReferralLinkKeeper />
        {children}
        {!isConcierge && <SiteFooter />}
        <GlobalVoiceAssistantDrawer />
      </AppShell>
    </>
  );
}
