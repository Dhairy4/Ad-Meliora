/**
 * Minimal in-memory sliding-window rate limiter (no external dependency).
 *
 * NOTE: state is per server instance — it resets on restart/cold start and
 * is not shared across replicas. Swap for Upstash Redis / Firestore counters
 * if the deployment needs a globally consistent limit.
 */

const hitsByKey = new Map();

/**
 * Extracts the client IP from a Next.js request.
 * @param {Request} request
 * @returns {string}
 */
export function getClientIp(request) {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0].trim();
    if (first) return first;
  }
  return request.headers.get('x-real-ip') || 'unknown';
}

/**
 * Records a hit and reports whether it is within the limit.
 * @param {string} key  e.g. `chat:<ip>` or `book-consultation:<ip>`
 * @param {number} limit  max requests allowed per window
 * @param {number} windowMs  window size in milliseconds
 * @returns {{ allowed: boolean, retryAfterSeconds: number }}
 */
export function checkRateLimit(key, limit, windowMs) {
  const now = Date.now();
  const windowStart = now - windowMs;

  let hits = hitsByKey.get(key) || [];
  hits = hits.filter((ts) => ts > windowStart);

  if (hits.length >= limit) {
    hitsByKey.set(key, hits);
    const retryAfterSeconds = Math.max(1, Math.ceil((hits[0] + windowMs - now) / 1000));
    return { allowed: false, retryAfterSeconds };
  }

  hits.push(now);
  hitsByKey.set(key, hits);

  // Opportunistic cleanup so the map does not grow unbounded.
  if (hitsByKey.size > 1000) {
    for (const [k, v] of hitsByKey) {
      if (!v.length || v[v.length - 1] <= windowStart) hitsByKey.delete(k);
    }
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

export const RATE_LIMITS = {
  forms: { limit: 5, windowMs: 60_000 },
  chat: { limit: 10, windowMs: 60_000 },
};
