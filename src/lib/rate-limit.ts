type Window = { count: number; resetAt: number };

const MAX_KEYS = 5000;

/**
 * Fixed-window limiter kept in memory. Each server instance counts on its own,
 * which is enough to slow down abuse of a personal contact form.
 */
export function createRateLimiter({ limit, windowMs }: { limit: number; windowMs: number }) {
  const windows = new Map<string, Window>();

  return function isAllowed(key: string, now = Date.now()): boolean {
    const current = windows.get(key);
    if (current && current.resetAt > now) {
      current.count += 1;
      return current.count <= limit;
    }

    if (windows.size >= MAX_KEYS) {
      for (const [storedKey, stored] of windows) {
        if (stored.resetAt <= now) windows.delete(storedKey);
      }
      if (windows.size >= MAX_KEYS) return false;
    }
    windows.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  };
}
