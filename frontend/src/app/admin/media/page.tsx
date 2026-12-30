"use client";

// Admin → Photos & videos (owner, 2026-12-30): admins and operators add their own photos and videos
// to the website (components/admin/staff/SiteMediaPanel.tsx). Every call goes through
// /api/admin/site-media (role-checked, audited).

import { useEffect, useState } from "react";
import { AdminHeader, StaffSignIn } from "@/components/admin/AdminHeader";
import { SiteMediaPanel } from "@/components/admin/staff/SiteMediaPanel";

const STAFF_ROLES = ["ADMIN", "OPERATOR"];

export default function AdminMediaPage() {
  const [access, setAccess] = useState<"checking" | "ok" | "denied" | "error">("checking");
  const [, setRole] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/auth/me")
      .then(async (res) => {
        if (res.status === 401 || res.status === 403) return setAccess("denied");
        if (!res.ok) return setAccess("error");
        const data = (await res.json().catch(() => ({}))) as { authenticated?: boolean; user?: { role?: string } };
        const r = data.user?.role ?? "";
        setRole(r);
        setAccess(data.authenticated && STAFF_ROLES.includes(r) ? "ok" : "denied");
      })
      .catch(() => setAccess("error"));
  }, []);

  return (
    <div className="min-h-screen bg-obsidian-50 text-obsidian-900">
      <AdminHeader current="/admin/media" eyebrow="Staff · Website" title="Photos & videos" subtitle="Add your own photos and videos to the home page, the landing pages and each tour page." />

      <div className="mx-auto max-w-7xl space-y-6 px-page py-8 sm:py-10">
        {access === "denied" && <StaffSignIn body="Sign in with an admin or operator account to change the website's photos and videos." />}
        {access === "error" && (
          <p role="alert" className="rounded-2xl bg-red-50 px-5 py-4 text-sm text-red-800 ring-1 ring-red-200">
            Couldn&apos;t reach the photos service. Try again in a moment.
          </p>
        )}
        <p aria-live="polite" className={message ? "rounded-2xl bg-ocean-50 px-5 py-3 text-sm text-ocean-800" : "sr-only"}>
          {message}
        </p>

        {access === "ok" && <SiteMediaPanel notify={setMessage} />}
      </div>
    </div>
  );
}
