const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { PG_URL, guestOrder } = require('./helpers');
const { loadConfig } = require('../src/config');
const { createApp } = require('../src/app');
const { createUser } = require('../src/services/users');

const skip = PG_URL ? false : 'set TEST_DATABASE_URL to run the PostgreSQL tests';

/** Starts the API on a private schema; several starts with the same schema share one database. */
async function boot(schema) {
  const config = loadConfig({
    DATABASE_URL: PG_URL, DATABASE_SCHEMA: schema, LOG_REQUESTS: 'false', WRITE_RATE_LIMIT: '1000', AUTH_RATE_LIMIT: '1000',
  });
  const { app, store } = await createApp(config);
  const server = await new Promise((resolve) => { const s = app.listen(0, '127.0.0.1', () => resolve(s)); });
  const base = `http://127.0.0.1:${server.address().port}/api/v1`;
  const call = async (url, options = {}) => {
    const res = await fetch(base + url, {
      method: options.method || 'GET',
      headers: { ...(options.body && { 'Content-Type': 'application/json' }), ...options.headers },
      body: options.body && JSON.stringify(options.body),
    });
    return { status: res.status, headers: res.headers, body: await res.json() };
  };
  return { store, call, stop: async () => { server.close(); await store.close(); } };
}

async function sql(schema, text, params) {
  const { Client } = require('pg');
  const client = new Client({ connectionString: PG_URL, options: `-c search_path=${schema}` });
  await client.connect();
  try { return (await client.query(text, params)).rows; } finally { await client.end(); }
}

test('data survives a restart and lives in real tables', { skip }, async () => {
  const schema = `t_${crypto.randomBytes(6).toString('hex')}`;
  let api = await boot(schema);
  try {
    // First start fills the empty database from the starter data.
    assert.equal((await sql(schema, 'SELECT count(*)::int AS n FROM products'))[0].n, 25);
    assert.equal((await api.call('/health')).body.database, 'postgres');

    await createUser(api.store, { name: 'Admin', email: 'admin@example.com', password: 'admin-password-1', role: 'admin' });
    const placed = (await api.call('/orders', { method: 'POST', body: guestOrder([{ id: 'fp-2', quantity: 2 }, { id: 'fp-1', quantity: 1 }]) })).body.data;
    const login = await api.call('/admin/session', { method: 'POST', body: { email: 'admin@example.com', password: 'admin-password-1' } });
    const cookie = login.headers.getSetCookie()[0].split(';')[0];
    await api.store.flush();

    const items = await sql(schema, 'SELECT product_id, quantity FROM order_items WHERE order_id = $1 ORDER BY line_no', [placed.id]);
    assert.deepEqual(items, [{ product_id: 'fp-2', quantity: 2 }, { product_id: 'fp-1', quantity: 1 }]);
    const stockBefore = (await sql(schema, "SELECT stock FROM products WHERE id = 'fp-2'"))[0].stock;
    await api.stop();

    // Same database, brand-new process.
    api = await boot(schema);
    assert.equal((await api.call('/health')).status, 200);
    const again = await api.call(`/orders/${placed.id}`, { headers: { 'X-Order-Token': placed.accessToken } });
    assert.equal(again.status, 200, 'the order is still there');
    assert.equal(again.body.data.items.length, 2);
    assert.equal(again.body.data.total, placed.total);
    assert.equal(api.store.data.products.find((p) => p.id === 'fp-2').stock, stockBefore);
    // The admin's session cookie still works after the restart.
    const me = await api.call('/admin/session', { headers: { Cookie: cookie } });
    assert.equal(me.status, 200);
    assert.equal(me.body.data.user.email, 'admin@example.com');
  } finally {
    await api.stop();
    await sql('public', `DROP SCHEMA IF EXISTS "${schema}" CASCADE`);
  }
});

test('changes and deletes are written, and the database refuses bad data', { skip }, async () => {
  const schema = `t_${crypto.randomBytes(6).toString('hex')}`;
  const api = await boot(schema);
  try {
    const { data } = api.store;
    data.products.find((p) => p.id === 'fp-1').price = 1111.5;
    data.messages.push({ id: crypto.randomUUID(), name: 'A', email: 'a@example.com', subject: 'S', message: 'Hello', status: 'new', createdAt: new Date().toISOString() });
    const removed = data.products.pop();
    await api.store.flush();
    assert.equal(Number((await sql(schema, "SELECT price FROM products WHERE id = 'fp-1'"))[0].price), 1111.5);
    assert.equal((await sql(schema, 'SELECT 1 FROM products WHERE id = $1', [removed.id])).length, 0);
    assert.equal((await sql(schema, 'SELECT count(*)::int AS n FROM messages'))[0].n, 1);

    // A bad change fails loudly, is not half-saved, and the next good save still goes through.
    data.products[0].stock = -5;
    await assert.rejects(api.store.flush(), /stock/);
    assert.equal((await sql(schema, 'SELECT stock FROM products ORDER BY seq LIMIT 1'))[0].stock >= 0, true);
    data.products[0].stock = 9;
    await api.store.flush();
    assert.equal((await sql(schema, 'SELECT stock FROM products ORDER BY seq LIMIT 1'))[0].stock, 9);
  } finally {
    await api.stop();
    await sql('public', `DROP SCHEMA IF EXISTS "${schema}" CASCADE`);
  }
});
