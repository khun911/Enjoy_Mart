const { ApiError, notFound } = require('../lib/errors');

function securityHeaders(req, res, next) {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'no-referrer',
    'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
    'Cache-Control': 'no-store',
  });
  next();
}

function cors(origins) {
  const allowed = new Set(origins);
  return (req, res, next) => {
    const { origin } = req.headers;
    res.vary('Origin');
    if (origin && allowed.has(origin)) {
      res.set({
        'Access-Control-Allow-Origin': origin,
        'Access-Control-Allow-Methods': 'GET,POST,PATCH,DELETE,OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type,Authorization,X-Order-Token',
        'Access-Control-Max-Age': '86400',
      });
    }
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    return next();
  };
}

/** Fixed-window limit per client IP, kept in memory. */
function rateLimit({ windowMs, max }) {
  const hits = new Map();
  setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits) if (entry.resetAt <= now) hits.delete(key);
  }, windowMs).unref();

  return (req, res, next) => {
    const now = Date.now();
    let entry = hits.get(req.ip);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(req.ip, entry);
    }
    entry.count += 1;
    if (entry.count <= max) return next();
    res.set('Retry-After', String(Math.ceil((entry.resetAt - now) / 1000)));
    return next(new ApiError(429, 'Too many requests, please try again later'));
  };
}

/** Lets browsers reuse public catalogue responses briefly. Express adds ETags. */
const publicCache = (seconds) => (req, res, next) => {
  res.set('Cache-Control', `public, max-age=${seconds}`);
  next();
};

const unknownRoute = (req, res, next) => next(notFound(`No route for ${req.method} ${req.path}`));

// Express recognises error handlers by their four arguments.
function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  const status = err.status || err.statusCode || 500;
  if (status >= 500) console.error(err);
  res.set('Cache-Control', 'no-store');
  return res.status(status).json({
    error: {
      message: status >= 500 ? 'Something went wrong' : err.message,
      details: err.details,
    },
  });
}

module.exports = { securityHeaders, cors, rateLimit, publicCache, unknownRoute, errorHandler };
