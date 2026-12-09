const buckets = new Map<string, { count: number; resetAt: number }>();
const loginFailures = new Map<string, { attempts: number; lockedUntil: number }>();

const MAX_BUCKET_ENTRIES = 5000;

function pruneExpired() {
  const now = Date.now();
  if (buckets.size > MAX_BUCKET_ENTRIES) {
    buckets.forEach((v, k) => {
      if (v.resetAt <= now) buckets.delete(k);
    });
  }
  if (loginFailures.size > MAX_BUCKET_ENTRIES) {
    loginFailures.forEach((v, k) => {
      if (v.lockedUntil <= now && v.attempts < 5) loginFailures.delete(k);
    });
  }
}

export function checkRateLimit(
  key: string,
  limit = 20,
  windowMs = 60_000
): { allowed: boolean; remaining: number; retryAfterSeconds: number } {
  pruneExpired();
  const now = Date.now();
  const entry = buckets.get(key);

  if (!entry || entry.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1, retryAfterSeconds: 0 };
  }

  if (entry.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }

  entry.count += 1;
  return { allowed: true, remaining: limit - entry.count, retryAfterSeconds: 0 };
}

/** Checks progressive failed-login lockout status (5+ bad attempts trigger exponential backoff). */
export function getLoginLockStatus(key: string): { locked: boolean; retryAfterSeconds: number; attempts: number } {
  const entry = loginFailures.get(key);
  if (!entry) return { locked: false, retryAfterSeconds: 0, attempts: 0 };
  const now = Date.now();
  if (entry.lockedUntil > now) {
    return {
      locked: true,
      retryAfterSeconds: Math.max(1, Math.ceil((entry.lockedUntil - now) / 1000)),
      attempts: entry.attempts,
    };
  }
  return { locked: false, retryAfterSeconds: 0, attempts: entry.attempts };
}

export function recordFailedLogin(key: string): { locked: boolean; retryAfterSeconds: number; attempts: number } {
  pruneExpired();
  const now = Date.now();
  const prev = loginFailures.get(key);
  const attempts = (prev?.attempts ?? 0) + 1;

  let lockMs = 0;
  if (attempts >= 7) lockMs = 15 * 60_000;
  else if (attempts === 6) lockMs = 3 * 60_000;
  else if (attempts === 5) lockMs = 60_000;

  const lockedUntil = lockMs > 0 ? now + lockMs : 0;
  loginFailures.set(key, { attempts, lockedUntil });
  return {
    locked: lockedUntil > now,
    retryAfterSeconds: lockMs > 0 ? Math.ceil(lockMs / 1000) : 0,
    attempts,
  };
}

export function clearLoginFailures(key: string): void {
  loginFailures.delete(key);
}
