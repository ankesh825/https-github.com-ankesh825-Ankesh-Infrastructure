import { describe, expect, it } from "vitest";
import { createSessionToken, hashPassword, hasPermission, verifyPassword, verifySessionToken } from "../auth";
import { DEPARTMENTS, PROJECT_LIFECYCLE_STAGES, ROLES } from "../constants";

describe("Authentication, RBAC & Enterprise Constants", () => {
  it("hashes and verifies passwords without plaintext storage", async () => {
    const hash = await hashPassword("Founder@Ankesh2026!");
    expect(hash).not.toContain("Founder@Ankesh2026!");
    expect(await verifyPassword("Founder@Ankesh2026!", hash)).toBe(true);
    expect(await verifyPassword("wrong-password", hash)).toBe(false);
  });

  it("creates and verifies JWT session tokens", async () => {
    const token = await createSessionToken("user_123");
    const decoded = await verifySessionToken(token);
    expect(decoded?.sub).toBe("user_123");
  });

  it("enforces least-privilege RBAC across roles", () => {
    const customer = {
      id: "c1",
      email: "c@test.com",
      name: "Client",
      roles: ["CUSTOMER"],
      permissions: ["projects:read", "design:read"],
    };
    expect(hasPermission(customer, "projects:read")).toBe(true);
    expect(hasPermission(customer, "founder:manage")).toBe(false);
    expect(hasPermission(customer, "vendors:approve")).toBe(false);
    expect(hasPermission(customer, "design:verify")).toBe(false);

    const founder = {
      id: "f1",
      email: "f@test.com",
      name: "Founder",
      roles: ["FOUNDER"],
      permissions: [],
    };
    expect(hasPermission(founder, "founder:manage")).toBe(true);
    expect(hasPermission(founder, "research:approve")).toBe(true);
  });

  it("defines 21 lifecycle stages, 12 departments, and 14 roles", () => {
    expect(PROJECT_LIFECYCLE_STAGES).toHaveLength(21);
    expect(DEPARTMENTS).toHaveLength(12);
    expect(ROLES).toHaveLength(14);
  });
});
