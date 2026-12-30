// Google Ads + GA4 purchase conversion, sent when the guest sees "Booking confirmed".
// Frost Peak's own IDs come from the build environment (NEXT_PUBLIC_GOOGLE_ADS_ID,
// NEXT_PUBLIC_GA4_ID, NEXT_PUBLIC_ADS_PURCHASE_EVENT). With no Ads ID set nothing is loaded or sent
// (2026-12-30: the IDs inherited from another company were removed).

export const GOOGLE_ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID ?? "";
export const GA4_ID = process.env.NEXT_PUBLIC_GA4_ID ?? "";
export const ADS_PURCHASE_EVENT = process.env.NEXT_PUBLIC_ADS_PURCHASE_EVENT ?? "purchase";

type Gtag = (...args: unknown[]) => void;

/**
 * Sends the Google Ads purchase conversion once per booking. Checkout pages don't all carry the
 * Google tag, so this loads it here (with both IDs) when the page hasn't already. The booking
 * reference goes as transaction_id, which also lets Google drop a duplicate on its side.
 */
export function trackAdsPurchase({ transactionId, value, currency }: { transactionId: string; value: number; currency: string }) {
  if (typeof window === "undefined" || !transactionId || !GOOGLE_ADS_ID) return;
  const key = `fp-ads-purchase:${transactionId}`;
  try {
    if (window.sessionStorage.getItem(key)) return;
    window.sessionStorage.setItem(key, "1");
  } catch {
    // Storage blocked: still send it; transaction_id keeps Google from counting it twice.
  }
  const w = window as unknown as { dataLayer?: unknown[]; gtag?: Gtag };
  w.dataLayer = w.dataLayer || [];
  if (!w.gtag) {
    w.gtag = function gtag() {
      // gtag.js reads the Arguments object itself, as in Google's snippet.
      // eslint-disable-next-line prefer-rest-params
      w.dataLayer!.push(arguments);
    };
  }
  const gtag = w.gtag;
  if (!document.querySelector('script[src*="googletagmanager.com/gtag/js"]')) {
    gtag("js", new Date());
    gtag("config", GOOGLE_ADS_ID);
    if (GA4_ID) gtag("config", GA4_ID);
    const s = document.createElement("script");
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS_ID}`;
    document.head.appendChild(s);
  }
  gtag("event", ADS_PURCHASE_EVENT, {
    value: Math.round(value * 100) / 100,
    currency: currency || "CAD",
    transaction_id: transactionId,
  });
}
