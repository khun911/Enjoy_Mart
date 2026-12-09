const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { startServer, guestOrder, WEB } = require('./helpers');
const { loadConfig } = require('../src/config');
const { createJsonStore } = require('../src/lib/store');
const { sha256 } = require('../src/lib/security');

test('every response carries security headers and a request id', async () => {
  const api = await startServer();
  try {
    const res = await api.call('/health');
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(res.headers.get('x-frame-options'), 'DENY');
    assert.match(res.headers.get('content-security-policy'), /default-src 'none'/);
    assert.match(res.headers.get('permissions-policy'), /camera=\(\)/);
    assert.equal(res.headers.get('x-powered-by'), null);
    assert.equal(res.headers.get('strict-transport-security'), null); // Only over HTTPS in production.
    assert.match(res.headers.get('x-request-id'), /^[0-9a-f-]{36}$/);
    assert.equal((await api.call('/admin/overview')).headers.get('cache-control'), 'no-store');
  } finally {
    await api.close();
  }
});

test('production adds HSTS and marks the session cookie Secure', async () => {
  const api = await startServer({ NODE_ENV: 'production', LOG_REQUESTS: 'false' });
  try {
    assert.match((await api.call('/health')).headers.get('strict-transport-security'), /max-age=31536000/);
    const { res } = await api.adminSession();
    assert.match(res.headers.getSetCookie()[0], /; Secure/i);
  } finally {
    await api.close();
  }
});

test('CORS lists exact websites, allows cookies for them and answers preflight', async () => {
  const api = await startServer();
  try {
    const ok = await api.call('/health', { origin: WEB });
    assert.equal(ok.headers.get('access-control-allow-origin'), WEB);
    assert.equal(ok.headers.get('access-control-allow-credentials'), 'true');
    const other = await api.call('/health', { origin: 'https://evil.example' });
    assert.equal(other.headers.get('access-control-allow-origin'), null);
    assert.equal(other.headers.get('access-control-allow-credentials'), null);
    const preflight = await fetch(`${api.base}/admin/orders`, { method: 'OPTIONS', headers: { Origin: WEB, 'Access-Control-Request-Method': 'PATCH' } });
    assert.equal(preflight.status, 204);
  } finally {
    await api.close();
  }
});

test('errors are tidy, tagged with the request id, and never leak internals', async () => {
  const api = await startServer();
  try {
    const broken = await api.call('/contact', { method: 'POST', body: '{oops' });
    assert.equal(broken.status, 400);
    assert.equal(broken.body.error.message, 'Request body is not valid JSON');
    assert.match(broken.body.error.requestId, /^[0-9a-f-]{36}$/);
    const huge = await api.call('/contact', { method: 'POST', body: { message: 'x'.repeat(40_000) } });
    assert.equal(huge.status, 413);
    assert.equal((await api.call('/missing')).status, 404);
    assert.equal((await api.call('/contact', { method: 'POST', body: [] })).status, 400);
    const proto = await api.call('/newsletter', { method: 'POST', body: '{"__proto__":{"admin":true},"email":"a@example.com"}' });
    assert.equal(proto.status, 201);
    assert.equal({}.admin, undefined);
  } finally {
    await api.close();
  }
});

test('stored data holds no usable secrets', async () => {
  const api = await startServer();
  try {
    const { token } = await api.customer();
    const order = (await api.call('/orders', { method: 'POST', body: guestOrder() })).body.data;
    await api.store.flush();

    let stored;
    if (api.store.kind === 'json') {
      stored = fs.readFileSync(api.config.dbFile, 'utf8');
      if (process.platform !== 'win32') assert.equal(fs.statSync(api.config.dbFile).mode & 0o777, 0o600);
    } else {
      const { Client } = require('pg');
      const client = new Client({ connectionString: api.config.database.url, options: `-c search_path=${api.config.database.schema}` });
      await client.connect();
      const tables = ['users', 'sessions', 'orders'];
      stored = JSON.stringify(await Promise.all(tables.map((t) => client.query(`SELECT * FROM ${t}`).then((r) => r.rows))));
      await client.end();
    }
    assert.equal(stored.includes(token), false, 'session token');
    assert.equal(stored.includes(order.accessToken), false, 'order token');
    assert.equal(stored.includes('secret-pass-1'), false, 'password');
    assert.ok(stored.includes(sha256(order.accessToken)));
  } finally {
    await api.close();
  }
});

test('data saved by an older version is upgraded on start', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'enjoy-mart-'));
  const file = path.join(dir, 'db.json');
  try {
    fs.writeFileSync(file, JSON.stringify({
      products: [{ id: 'a1', name: 'A', price: 1, inStock: false }, { id: 'a2', name: 'B', price: 1, inStock: true }],
      deals: [], categories: [], reviews: [], users: [], subscribers: [],
      orders: [{ id: 'ORD-1', accessToken: 'plain-token', items: [] }],
      messages: [{ id: 'm1' }],
    }));
    const { data } = createJsonStore(file);
    assert.deepEqual(data.products.map((p) => [p.stock, p.sku, 'inStock' in p]), [[0, 'EM-A1', false], [50, 'EM-A2', false]]);
    assert.equal(data.orders[0].accessToken, undefined);
    assert.equal(data.orders[0].accessTokenHash, sha256('plain-token'));
    assert.equal(data.messages[0].status, 'new');
    assert.deepEqual([data.sessions, data.audit], [[], []]);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('unsafe settings are refused at start', () => {
  assert.throws(() => loadConfig({ CORS_ORIGINS: '*' }), /exact origins/);
  assert.throws(() => loadConfig({ COOKIE_SAMESITE: 'None' }), /HTTPS/);
  assert.throws(() => loadConfig({ COOKIE_SAMESITE: 'Wild' }), /one of/);
  assert.equal(loadConfig({ NODE_ENV: 'production', COOKIE_SAMESITE: 'None' }).session.sameSite, 'None');
});
