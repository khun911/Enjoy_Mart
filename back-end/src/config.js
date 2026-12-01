const crypto = require('node:crypto');
const path = require('node:path');

function loadConfig(env = process.env) {
  const isProduction = env.NODE_ENV === 'production';
  const secret = env.TOKEN_SECRET || '';

  if (isProduction && secret.length < 32) {
    throw new Error('TOKEN_SECRET (32+ characters) is required in production');
  }

  return {
    port: Number(env.PORT) || 7600,
    corsOrigins: (env.CORS_ORIGINS || 'http://localhost:3000').split(',').map((o) => o.trim()),
    // A random secret in development means logins expire when the server restarts.
    tokenSecret: secret || crypto.randomBytes(32).toString('hex'),
    tokenTtlSeconds: 60 * 60 * 24 * 7,
    dbFile: env.DB_FILE || path.join(__dirname, '..', 'storage', 'db.json'),
    admin: { email: env.ADMIN_EMAIL, password: env.ADMIN_PASSWORD },
    // Set to the number of reverse proxies in front of the app (for correct client IPs).
    trustProxy: Number(env.TRUST_PROXY) || 0,
  };
}

module.exports = { loadConfig };
