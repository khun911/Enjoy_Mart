const { parseCookies } = require('../lib/cookies');
const { unauthorized, forbidden } = require('../lib/errors');

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

function createAuth({ sessions, config }) {
  const allowedOrigins = new Set(config.corsOrigins);
  const { cookieName } = config.session;

  /**
   * Finds the signed-in user from an `Authorization: Bearer` token (API clients)
   * or the session cookie (the admin site). Sets req.user, or leaves it empty.
   */
  function identify(req, res, next) {
    const header = req.get('authorization');
    let token;
    let via;

    if (header) {
      const [scheme, value] = header.split(' ');
      if (scheme !== 'Bearer' || !value) return next(unauthorized('Invalid or expired token'));
      [token, via] = [value, 'bearer'];
    } else {
      [token, via] = [parseCookies(req.headers.cookie)[cookieName], 'cookie'];
    }
    if (!token) return next();

    const found = sessions.resolve(token);
    if (!found) {
      if (via === 'bearer') return next(unauthorized('Invalid or expired token'));
      sessions.clearCookie(res); // Stale cookie: treat as signed out.
      return next();
    }

    // Cookies are sent by the browser automatically, so a request that changes data
    // must come from one of our own websites (blocks cross-site request forgery).
    if (via === 'cookie' && !SAFE_METHODS.has(req.method) && !allowedOrigins.has(req.get('origin'))) {
      return next(forbidden('Request blocked: it did not come from the Enjoy-Mart website'));
    }

    req.user = found.user;
    req.sessionToken = token;
    return next();
  }

  const requireUser = (req, res, next) => next(req.user ? undefined : unauthorized());

  const requireAdmin = (req, res, next) => {
    if (!req.user) return next(unauthorized());
    return next(req.user.role === 'admin' ? undefined : forbidden());
  };

  return { identify, requireUser, requireAdmin };
}

module.exports = { createAuth };
