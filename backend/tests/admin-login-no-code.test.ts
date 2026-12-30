// Frost Peak's admin sign-in asks only for the password (owner, 2026-12-30: "OTP hata de, sirf
// Frost Peak admin login ke liye"). Only admin, operator and dispatch accounts on the admin portal;
// everyone else, and every other sign-in, still gets the emailed code.

import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import request from "supertest";
import prisma from "@/lib/db/prisma";
import { createApp } from "@/app";
import { hashPassword, type UserRole } from "@/lib/auth/auth";
import { setEmailProvider } from "@/lib/email/email.provider";

const app = createApp();
const ip = () => `10.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}`;
const PASSWORD = "a-long-password-123";
const emails: Partial<Record<UserRole, string>> = {};

beforeAll(async () => {
  const hash = await hashPassword(PASSWORD);
  for (const role of ["ADMIN", "OPERATOR", "DISPATCHER", "SEO_MANAGER", "CUSTOMER"] as UserRole[]) {
    const email = `nocode-${role.toLowerCase()}-${Date.now()}${Math.floor(Math.random() * 1e6)}@example.com`;
    await prisma.user.create({ data: { email, passwordHash: hash, name: role, role } });
    emails[role] = email;
  }
  setEmailProvider({ sendEmail: async () => ({ success: true, messageId: "m1" }) });
});

afterAll(() => setEmailProvider(null));
afterEach(() => {
  delete process.env.ADMIN_LOGIN_EMAIL_CODE;
});

const login = (role: UserRole, body: Record<string, unknown> = {}) =>
  request(app).post("/api/auth/login").set("X-Forwarded-For", ip()).send({ email: emails[role], password: PASSWORD, enforceOtp: true, ...body });

describe("admin sign-in without the emailed code", () => {
  it.each(["ADMIN", "OPERATOR", "DISPATCHER"] as UserRole[])("signs %s straight in on the admin portal", async (role) => {
    const res = await login(role, { expectedPortal: "admin" });
    expect(res.status).toBe(200);
    expect(res.body.requireOtp).toBeUndefined();
    expect(String(res.headers["set-cookie"] ?? "")).toMatch(/vc_token=/);
  });

  it("still refuses a wrong password", async () => {
    const res = await request(app).post("/api/auth/login").set("X-Forwarded-For", ip()).send({ email: emails.ADMIN, password: "wrong-password-123", expectedPortal: "admin" });
    expect(res.status).toBe(401);
  });

  it("keeps the code for the SEO portal, customers and sign-ins outside the admin portal", async () => {
    expect((await login("SEO_MANAGER", { expectedPortal: "admin" })).body.requireOtp).toBe(true);
    expect((await login("CUSTOMER", { expectedPortal: "admin" })).status).toBe(403);
    expect((await login("ADMIN")).body.requireOtp).toBe(true);
  });

  it("asks for the code again when ADMIN_LOGIN_EMAIL_CODE=on", async () => {
    process.env.ADMIN_LOGIN_EMAIL_CODE = "on";
    expect((await login("ADMIN", { expectedPortal: "admin" })).body.requireOtp).toBe(true);
  });
});
