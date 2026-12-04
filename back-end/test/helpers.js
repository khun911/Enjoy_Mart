const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { loadConfig } = require('../src/config');
const { createApp } = require('../src/app');
const { createUser } = require('../src/services/users');

// Set TEST_DATABASE_URL to run the whole suite against PostgreSQL (each server gets its own schema).
const PG_URL = process.env.TEST_DATABASE_URL || '';

const WEB = 'http://localhost:3000';

/** Starts a private copy of the API on a random port with its own temporary database. */
async function startServer(env = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'enjoy-mart-'));
  const config = loadConfig({
    DB_FILE: path.join(dir, 'db.json'),
    ...(PG_URL && { DATABASE_URL: PG_URL, DATABASE_SCHEMA: `t_${crypto.randomBytes(6).toString('hex')}` }),
    LOG_REQUESTS: 'false',
    WRITE_RATE_LIMIT: '1000',
    AUTH_RATE_LIMIT: '1000',
    ...env,
  });
  const { app, store } = await createApp(config);
  const server = await new Promise((resolve) => { const s = app.listen(0, '127.0.0.1', () => resolve(s)); });
  const base = `http://127.0.0.1:${server.address().port}/api/v1`;

  async function call(url, { method = 'GET', body, token, cookie, origin, headers = {} } = {}) {
    const res = await fetch(base + url, {
      method,
      headers: {
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
        ...(cookie && { Cookie: cookie }),
        ...(origin && { Origin: origin }),
        ...headers,
      },
      body: typeof body === 'string' ? body : body && JSON.stringify(body),
    });
    const text = await res.text();
    return { status: res.status, headers: res.headers, body: text ? JSON.parse(text) : null };
  }

  const close = async () => {
    server.close();
    await store.close();
    if (config.database.url) {
      const { Client } = require('pg');
      const client = new Client({ connectionString: config.database.url });
      await client.connect();
      await client.query(`DROP SCHEMA IF EXISTS "${config.database.schema}" CASCADE`);
      await client.end();
    }
    fs.rmSync(dir, { recursive: true, force: true });
  };

  /** Creates an admin and signs in through the admin website's cookie flow. */
  async function adminSession(email = 'admin@example.com', password = 'admin-password-1') {
    await createUser(store, { name: 'Admin', email, password, role: 'admin' });
    const res = await call('/admin/session', { method: 'POST', body: { email, password } });
    const cookie = res.headers.getSetCookie()[0].split(';')[0];
    // Same shortcut the website uses: the cookie plus an allowed Origin.
    const admin = (url, options = {}) => call(url, { origin: WEB, ...options, cookie });
    return { cookie, admin, res };
  }

  async function customer(email = 'dara@example.com') {
    const res = await call('/auth/register', { method: 'POST', body: { name: 'Dara', email, password: 'secret-pass-1' } });
    return { token: res.body.data.token, user: res.body.data.user };
  }

  return { call, store, config, dir, close, adminSession, customer, base };
}

const guestOrder = (items = [{ id: 'fp-2', quantity: 2 }], extra = {}) => ({
  email: 'buyer@example.com',
  name: 'Buyer',
  shippingAddress: 'Phnom Penh, Cambodia',
  paymentMethod: 'qr',
  items,
  ...extra,
});

module.exports = { startServer, guestOrder, WEB, PG_URL };
