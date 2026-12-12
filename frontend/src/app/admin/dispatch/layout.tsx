import type { Metadata } from "next";

// The page is a client component, so its title and description are set here (WCAG 2.4.2).
export const metadata: Metadata = {
  title: "Dispatch Board | Frost Peak Admin",
  description: "Daily dispatch board for Frost Peak operations.",
  robots: { index: false, follow: false },
};

export default function AdminDispatchLayout({ children }: { children: React.ReactNode }) {
  return children;
}
