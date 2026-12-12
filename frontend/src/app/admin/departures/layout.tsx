import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Departures | Frost Peak Admin",
  robots: { index: false, follow: false },
};

export default function AdminDeparturesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
