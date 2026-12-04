const crypto = require('node:crypto');
const { ApiError, notFound } = require('../lib/errors');

/** Gives every request an id (returned in X-Request-Id) and logs one line per request. */
function requestContext({ log }) {
  return (req, res, next) => {
    req.id = crypto.randomUUID();
    res.set('X-Request-Id', req.id);
    if (log) {
      const start = process.hrtime.bigint();
      res.on('finish', () => {
        console.log(JSON.stringify({
          time: new Date().toISOString(),
          id: req.id,
          method: req.method,
          path: req.path,
          status: res.statusCode,
          ms: Math.round(Number(process.hrtime.bigint() - start) / 1e6),
          ip: req.ip,
        }));
      });
    }
    next();
  };
}

function securityHeaders({ isProduction }) {
  return (req, res, next) => {
    res.set({
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'no-referrer',
      'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
      'Cross-Origin-Resource-Policy': 'same-site',
      'Cache-Control': 'no-store',
      ...(isProduction && { 'Strict-Transport-Security': 'max-age=31536000; includeSubDomains' }),
    });
    next();
  };
}

/** Only the listed websites may call the API from a browser. Cookies are allowed for them. */
function cors(origins) {
  const allowed = new Set(origins);
  return (req, res, next) => {
    const { origin } = req.headers;
    res.vary('Origin');
    if (origin && allowed.has(origin)) {
      res.set({
        'Access-Control-Allow-Origin': origin,
        'Access-Control-Allow-Credentials': 'true',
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

const KNOWN_BODY_ERRORS = {
  'entity.parse.failed': [400, 'Request body is not valid JSON'],
  'entity.too.large': [413, 'Request body is too large'],
};

// Express recognises error handlers by their four arguments.
function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  const [bodyStatus, bodyMessage] = KNOWN_BODY_ERRORS[err.type] || [];
  const status = bodyStatus || err.status || err.statusCode || 500;
  if (status >= 500) console.error(req.id, err);
  res.set('Cache-Control', 'no-store');
  return res.status(status).json({
    error: {
      message: status >= 500 ? 'Something went wrong' : bodyMessage || err.message,
      details: err.details,
      requestId: req.id,
    },
  });
}

module.exports = { requestContext, securityHeaders, cors, rateLimit, publicCache, unknownRoute, errorHandler };
