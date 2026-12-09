import { describe, expect, it } from "vitest";
import {
  checkRateLimit,
  clearLoginFailures,
  getLoginLockStatus,
  recordFailedLogin,
} from "../rate-limit";
import {
  isSafeHttpOrRelativeUrl,
  sanitizeFileName,
  validateUploadMetadata,
} from "../security";
import { getJwtSecret, hasPermission, hasRole, type SessionUser } from "../auth";

describe("Phase 1 Security Guards, Lockout & Validation", () => {
  it("enforces sliding window rate limits", () => {
    const key = `test-rl-${Date.now()}`;
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    const blocked = checkRateLimit(key, 2, 60_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("triggers exponential failed-login lockout after 5 bad attempts and resets cleanly", () => {
    const key = `test-lock-${Date.now()}`;
    for (let i = 0; i < 4; i++) {
      const st = recordFailedLogin(key);
      expect(st.locked).toBe(false);
    }
    const lock5 = recordFailedLogin(key);
    expect(lock5.locked).toBe(true);
    expect(lock5.retryAfterSeconds).toBe(60);
    expect(getLoginLockStatus(key).locked).toBe(true);

    clearLoginFailures(key);
    expect(getLoginLockStatus(key).locked).toBe(false);
  });

  it("rejects unsafe script/protocol URLs and traversal filenames", () => {
    expect(isSafeHttpOrRelativeUrl("https://ankeshinfrastructure.com/docs/boq.pdf")).toBe(true);
    expect(isSafeHttpOrRelativeUrl("/uploads/plan.pdf")).toBe(true);
    expect(isSafeHttpOrRelativeUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeHttpOrRelativeUrl("data:text/html,<script>alert(1)</script>")).toBe(false);
    expect(isSafeHttpOrRelativeUrl("//evil.example.com/phish")).toBe(false);

    expect(sanitizeFileName("../../etc/passwd")).toBe("passwd");
    expect(validateUploadMetadata({ fileName: "shell.exe", sizeBytes: 1024 }).valid).toBe(false);
    expect(validateUploadMetadata({ fileName: "plan.pdf", sizeBytes: 30 * 1024 * 1024 }).valid).toBe(false);
    expect(validateUploadMetadata({ fileName: "station layout v2.pdf", sizeBytes: 1024 }).valid).toBe(true);
  });

  it("fails closed on production AUTH_SECRET and validates RBAC role helpers", () => {
    const origEnv = process.env.NODE_ENV;
    const origSecret = process.env.AUTH_SECRET;
    try {
      (process.env as Record<string, string | undefined>).NODE_ENV = "production";
      process.env.AUTH_SECRET = "short";
      expect(() => getJwtSecret()).toThrow();

      process.env.AUTH_SECRET = "a".repeat(40);
      expect(getJwtSecret().byteLength).toBe(40);
    } finally {
      (process.env as Record<string, string | undefined>).NODE_ENV = origEnv;
      process.env.AUTH_SECRET = origSecret;
    }

    expect(hasPermission(null, "projects:read")).toBe(false);
    const customer: SessionUser = {
      id: "u1",
      email: "c@test.com",
      name: "Client",
      roles: ["CUSTOMER"],
      permissions: ["projects:read"],
    };
    expect(hasPermission(customer, "projects:read")).toBe(true);
    expect(hasPermission(customer, "founder:manage")).toBe(false);
    expect(hasRole(customer, "FOUNDER")).toBe(false);
  });
});

