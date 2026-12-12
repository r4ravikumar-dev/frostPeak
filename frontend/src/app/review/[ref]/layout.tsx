import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Review Your Trip | Frost Peak",
  description: "Tell us how your day with Frost Peak went.",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
