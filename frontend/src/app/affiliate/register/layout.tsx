import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Partner Registration & Application | Frost Peak Affiliate Portal",
  description: "Apply to the Frost Peak partner program to earn commissions on Banff tours and shuttles.",
  alternates: { canonical: "/affiliate/register" },
  // Sign-in forms stay out of the index, but their links are followed (audit spreadsheet: Nofollow).
  robots: { index: false, follow: true },
};

export default function AffiliateRegisterLayout({ children }: { children: React.ReactNode }) {
  return children;
}
