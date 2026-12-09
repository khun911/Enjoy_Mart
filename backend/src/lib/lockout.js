const { ApiError } = require('./errors');

/**
 * Limits sign-in attempts per email + IP address. Attempts are counted before the
 * password is checked, so a burst of parallel guesses cannot slip past the limit.
 * A successful sign-in resets the counter. Kept in memory.
 */
function createLockout({ maxAttempts = 5, windowMs = 15 * 60_000, maxEntries = 10_000 } = {}) {
  const entries = new Map();
  const keyOf = (email, ip) => `${email}|${ip}`;

  setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of entries) if (entry.resetAt <= now) entries.delete(key);
  }, windowMs).unref();

  return {
    attempt(email, ip) {
      const key = keyOf(email, ip);
      const now = Date.now();
      let entry = entries.get(key);
      if (!entry || entry.resetAt <= now) {
        if (entries.size >= maxEntries) entries.delete(entries.keys().next().value);
        entry = { count: 0, resetAt: now + windowMs };
        entries.set(key, entry);
      }
      entry.count += 1;
      if (entry.count > maxAttempts) {
        const minutes = Math.ceil((entry.resetAt - now) / 60_000);
        throw new ApiError(429, `Too many sign-in attempts. Try again in ${minutes} minute${minutes === 1 ? '' : 's'}.`);
      }
    },
    succeed(email, ip) {
      entries.delete(keyOf(email, ip));
    },
  };
}

module.exports = { createLockout };
