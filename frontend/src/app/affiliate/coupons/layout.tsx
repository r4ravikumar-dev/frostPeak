import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Coupons | Frost Peak Affiliate Portal",
  description: "Coupon codes the Frost Peak team created for you, and how to request one.",
  robots: { index: false, follow: false },
};

export default function AffiliateCouponsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
