/**
 * In-memory fixed-window rate limiter.
 * Suitable for dev and single-instance deployments. For production on Vercel
 * serverless, swap this for Upstash Redis (see README).
 */
interface Window {
  count: number;
  resetAt: number;
}

const stores = new Map<string, Window>();

export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const entry = stores.get(key);

  if (!entry || now >= entry.resetAt) {
    stores.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1, resetAt: now + windowMs };
  }

  if (entry.count >= limit) {
    return { allowed: false, remaining: 0, resetAt: entry.resetAt };
  }

  entry.count += 1;
  return { allowed: true, remaining: limit - entry.count, resetAt: entry.resetAt };
}

export function clearRateLimit(key: string) {
  stores.delete(key);
}
