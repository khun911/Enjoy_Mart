const path = require('node:path');

const SAME_SITE = ['Lax', 'Strict', 'None'];

function loadConfig(env = process.env) {
  const isProduction = env.NODE_ENV === 'production';
  const hours = (name, fallback) => (Number(env[name]) || fallback) * 3600;
  const limit = (name, max, windowMinutes) => ({ max: Number(env[name]) || max, windowMs: windowMinutes * 60_000 });

  const corsOrigins = (env.CORS_ORIGINS || 'http://localhost:3000').split(',').map((o) => o.trim()).filter(Boolean);
  if (corsOrigins.includes('*')) throw new Error('CORS_ORIGINS must list exact origins, not *');

  const sameSite = env.COOKIE_SAMESITE || 'Lax';
  if (!SAME_SITE.includes(sameSite)) throw new Error(`COOKIE_SAMESITE must be one of: ${SAME_SITE.join(', ')}`);
  if (sameSite === 'None' && !isProduction) throw new Error('COOKIE_SAMESITE=None needs HTTPS (NODE_ENV=production)');

  return {
    isProduction,
    port: Number(env.PORT) || 7600,
    corsOrigins,
    dbFile: env.DB_FILE || path.join(__dirname, '..', '..', 'database', 'storage', 'db.json'),
    // PostgreSQL connection. Leave DATABASE_URL empty to use the JSON file instead.
    database: {
      url: env.DATABASE_URL || '',
      ssl: env.DATABASE_SSL === 'true',
      schema: env.DATABASE_SCHEMA || undefined,
    },
    admin: { email: env.ADMIN_EMAIL, password: env.ADMIN_PASSWORD },
    // Set to the number of reverse proxies in front of the app (for correct client IPs).
    trustProxy: Number(env.TRUST_PROXY) || 0,
    // Used to group sales by day on the admin dashboard.
    timezone: env.STORE_TIMEZONE || 'UTC',
    logRequests: env.LOG_REQUESTS ? env.LOG_REQUESTS === 'true' : env.NODE_ENV !== 'test',
    session: {
      cookieName: 'em_session',
      adminTtlSeconds: hours('ADMIN_SESSION_HOURS', 8),
      customerTtlSeconds: hours('CUSTOMER_SESSION_HOURS', 24 * 7),
      cookieSecure: isProduction,
      sameSite,
    },
    rateLimits: {
      write: limit('WRITE_RATE_LIMIT', 30, 10),
      auth: limit('AUTH_RATE_LIMIT', 20, 15),
    },
  };
}

module.exports = { loadConfig };
