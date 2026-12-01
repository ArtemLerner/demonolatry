/**
 * In-memory fixed-window rate limiter.
 *
 * SECURITY NOTE: This store is per-process memory. On serverless platforms
 * (Vercel, Netlify, AWS Lambda) each invocation runs in isolation, so rate
 * limits are NOT shared across instances and CAN be bypassed by distributing
 * requests across many invocations.
 *
 * For production, replace this with a shared store such as Upstash Redis:
 *   import { Ratelimit } from "@upstash/ratelimit"
 *   const ratelimit = new Ratelimit({ redis: new Redis({...}), limiter: Ratelimit.slidingWindow(10, "60 s") })
 *
 * Until then, this provides meaningful protection for single-instance dev
 * deployments and small-scale hosting.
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
