import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Products & Your Links | Frost Peak Affiliate Portal",
  description: "Your own referral link for every Frost Peak tour, shuttle and multi-day package.",
  robots: { index: false, follow: false },
};

export default function AffiliateProductsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
