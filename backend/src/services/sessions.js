const { randomToken, sha256 } = require('../lib/security');

const MAX_SESSIONS_PER_USER = 10;

/**
 * Server-side sessions. The browser (or API client) holds a random token; only its
 * SHA-256 hash is stored, so a leaked database cannot be used to sign in.
 * Deleting a session signs that device out immediately.
 */
function createSessions(store, config) {
  const { data } = store;
  const { cookieName, cookieSecure, sameSite } = config.session;
  const cookieOptions = { httpOnly: true, secure: cookieSecure, sameSite: sameSite.toLowerCase(), path: '/' };

  function purgeExpired() {
    const now = Date.now();
    data.sessions = data.sessions.filter((s) => s.expiresAt > now);
  }

  function create(user, { ip, userAgent }) {
    purgeExpired();
    const ttlSeconds = user.role === 'admin' ? config.session.adminTtlSeconds : config.session.customerTtlSeconds;

    const own = data.sessions.filter((s) => s.userId === user.id).sort((a, b) => a.createdAt - b.createdAt);
    const drop = new Set(own.slice(0, Math.max(0, own.length - MAX_SESSIONS_PER_USER + 1)).map((s) => s.id));
    if (drop.size) data.sessions = data.sessions.filter((s) => !drop.has(s.id));

    const token = randomToken();
    const now = Date.now();
    data.sessions.push({
      id: sha256(token),
      userId: user.id,
      createdAt: now,
      expiresAt: now + ttlSeconds * 1000,
      ip,
      userAgent: String(userAgent || '').slice(0, 200),
    });
    store.save();
    return { token, ttlSeconds, expiresAt: new Date(now + ttlSeconds * 1000).toISOString() };
  }

  function resolve(token) {
    const id = sha256(token);
    const session = data.sessions.find((s) => s.id === id);
    if (!session || session.expiresAt <= Date.now()) return null;
    const user = data.users.find((u) => u.id === session.userId);
    return user ? { session, user } : null;
  }

  function revoke(token) {
    const id = sha256(token);
    data.sessions = data.sessions.filter((s) => s.id !== id);
    store.save();
  }

  const setCookie = (res, token, ttlSeconds) => res.cookie(cookieName, token, { ...cookieOptions, maxAge: ttlSeconds * 1000 });
  const clearCookie = (res) => res.clearCookie(cookieName, cookieOptions);

  purgeExpired();
  return { create, resolve, revoke, setCookie, clearCookie };
}

module.exports = { createSessions };
