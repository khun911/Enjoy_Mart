const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { loadConfig } = require('../src/config');
const { createApp } = require('../src/app');
const { createUser } = require('../src/routes/auth');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'enjoy-mart-'));
const config = loadConfig({ DB_FILE: path.join(dir, 'db.json') });
let server;
let base;
let store;

before(async () => {
  const built = createApp(config);
  store = built.store;
  await new Promise((resolve) => { server = built.app.listen(0, resolve); });
  base = `http://127.0.0.1:${server.address().port}/api/v1`;
});

after(() => {
  server.close();
  fs.rmSync(dir, { recursive: true, force: true });
});

async function call(url, { method = 'GET', body, token, headers = {} } = {}) {
  const res = await fetch(base + url, {
    method,
    headers: {
      ...(body !== undefined && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` }),
      ...headers,
    },
    body: typeof body === 'string' ? body : body && JSON.stringify(body),
  });
  const text = await res.text();
  return { status: res.status, headers: res.headers, body: text ? JSON.parse(text) : null };
}

const order = {
  email: 'buyer@example.com',
  shippingAddress: 'Phnom Penh, Cambodia',
  paymentMethod: 'qr',
  items: [{ id: 'fp-2', quantity: 2, price: 0.01 }],
};

test('health check', async () => {
  const res = await call('/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'OK');
});

test('products: filter, sort, paginate and cache', async () => {
  const res = await call('/products?category=electronics&sort=price-asc&limit=3');
  assert.equal(res.status, 200);
  assert.equal(res.body.data.length, 3);
  assert.ok(res.body.data.every((p) => p.category === 'Electronics'));
  assert.ok(res.body.data[0].price <= res.body.data[1].price);
  assert.match(res.headers.get('cache-control'), /max-age=60/);
  const again = await fetch(`${base}/products?category=electronics&sort=price-asc&limit=3`, {
    headers: { 'If-None-Match': res.headers.get('etag'), 'Cache-Control': 'max-age=0' },
  });
  assert.equal(again.status, 304);
});

test('products: search and bad input', async () => {
  const found = await call('/products?q=sony');
  assert.ok(found.body.meta.total > 0);
  for (const query of ['limit=1000', 'sort=__proto__', 'q=a&q=b', 'page=abc', 'minPrice=']) {
    assert.equal((await call(`/products?${query}`)).status, 400, query);
  }
  assert.equal((await call('/products/nope')).status, 404);
});

test('categories, deals and published reviews', async () => {
  assert.equal((await call('/categories')).body.data.length, 9);
  assert.equal((await call('/deals')).body.data.length, 4);
  const reviews = (await call('/reviews')).body.data;
  assert.ok(reviews.every((r) => r.status === 'Published' && !r.clientEmail));
});

test('order totals are calculated by the server', async () => {
  const res = await call('/orders/quote', { method: 'POST', body: { ...order, promoCode: 'enjoy20' } });
  assert.equal(res.status, 200);
  assert.deepEqual(
    [res.body.data.subtotal, res.body.data.discount, res.body.data.shipping, res.body.data.tax, res.body.data.total],
    [498, 99.6, 0, 31.87, 430.27],
  );
});

test('flash deals use the deal price; small orders pay shipping', async () => {
  const res = await call('/orders/quote', { method: 'POST', body: { items: [{ id: 'deal-4', quantity: 1 }] } });
  assert.deepEqual([res.body.data.subtotal, res.body.data.shipping], [49, 9.99]);
});

test('invalid orders are rejected', async () => {
  const bad = [
    { ...order, items: [] },
    { ...order, items: [{ id: 'fp-2', quantity: -1 }] },
    { ...order, items: [{ id: 'fp-2', quantity: 60 }, { id: 'fp-2', quantity: 60 }] },
    { ...order, items: [{ id: 'ghost', quantity: 1 }] },
    { ...order, promoCode: 'FREE' },
    { ...order, email: 'nope' },
  ];
  for (const body of bad) {
    assert.equal((await call('/orders', { method: 'POST', body })).status, 400);
  }
});

test('guest order is private to the token holder', async () => {
  const created = await call('/orders', { method: 'POST', body: order });
  assert.equal(created.status, 201);
  assert.equal(created.body.data.paymentStatus, 'pending');
  const { id, accessToken } = created.body.data;
  assert.equal((await call(`/orders/${id}`)).status, 404);
  assert.equal((await call(`/orders/${id}`, { headers: { 'X-Order-Token': 'wrong' } })).status, 404);
  const seen = await call(`/orders/${id}`, { headers: { 'X-Order-Token': accessToken } });
  assert.equal(seen.status, 200);
  assert.equal(seen.body.data.accessToken, undefined);
});

test('register, login and protected routes', async () => {
  const body = { name: 'Dara', email: 'Dara@Example.com', password: 'secret-pass-1', role: 'admin' };
  const reg = await call('/auth/register', { method: 'POST', body });
  assert.equal(reg.status, 201);
  assert.equal(reg.body.data.user.role, 'customer');
  assert.equal(reg.body.data.user.passwordHash, undefined);
  assert.equal((await call('/auth/register', { method: 'POST', body })).status, 409);

  const wrong = await call('/auth/login', { method: 'POST', body: { email: body.email, password: 'bad' } });
  assert.equal(wrong.status, 401);
  const login = await call('/auth/login', { method: 'POST', body });
  const { token } = login.body.data;

  assert.equal((await call('/auth/me', { token })).body.data.email, 'dara@example.com');
  assert.equal((await call('/auth/me', { token: `${token}x` })).status, 401);
  assert.equal((await call('/admin/stats', { token })).status, 403);
  assert.equal((await call('/admin/stats')).status, 401);

  await call('/orders', { method: 'POST', body: order, token });
  assert.equal((await call('/orders/mine', { token })).body.data.length, 1);

  const review = { productId: 'fp-2', rating: 5, comment: 'Works very well' };
  assert.equal((await call('/reviews', { method: 'POST', body: review, token })).body.data.status, 'Pending');
  assert.equal((await call('/reviews', { method: 'POST', body: review, token })).status, 409);
});

test('admin manages products and order status', async () => {
  const email = 'admin@example.com';
  const password = 'admin-password-1';
  await createUser(store, { name: 'Admin', email, password, role: 'admin' });
  const { token } = (await call('/auth/login', { method: 'POST', body: { email, password } })).body.data;

  const product = { name: 'Test Mug', category: 'Home & Living', price: 12, image: 'https://images.unsplash.com/x' };
  const created = await call('/admin/products', { method: 'POST', body: product, token });
  assert.equal(created.status, 201);
  const { id } = created.body.data;
  await call(`/admin/products/${id}`, { method: 'PATCH', body: { price: 15, id: 'hack' }, token });
  assert.equal((await call(`/products/${id}`)).body.data.price, 15);
  assert.equal((await call(`/admin/products/${id}`, { method: 'DELETE', token })).status, 204);
  assert.equal((await call(`/products/${id}`)).status, 404);

  const orderId = store.data.orders[0].id;
  const patch = (status) => call(`/admin/orders/${orderId}`, { method: 'PATCH', body: { status }, token });
  assert.equal((await patch('Delivered')).status, 409);
  assert.equal((await patch('In Transit')).status, 200);
  assert.equal((await call('/admin/stats', { token })).status, 200);
});

test('newsletter and contact are saved to disk', async () => {
  for (let i = 0; i < 2; i += 1) {
    const res = await call('/newsletter', { method: 'POST', body: { email: 'a@example.com' } });
    assert.equal(res.status, 201);
  }
  const msg = { name: 'A', email: 'a@example.com', subject: 'Hi', message: 'Hello there' };
  assert.equal((await call('/contact', { method: 'POST', body: msg })).status, 201);
  const saved = JSON.parse(fs.readFileSync(config.dbFile, 'utf8'));
  assert.equal(saved.subscribers.length, 1);
  assert.equal(saved.messages.length, 1);
});

test('errors, CORS and security headers', async () => {
  const broken = await call('/contact', { method: 'POST', body: '{oops' });
  assert.equal(broken.status, 400);
  assert.equal((await call('/missing')).status, 404);
  const ok = await call('/health', { headers: { Origin: 'http://localhost:3000' } });
  assert.equal(ok.headers.get('access-control-allow-origin'), 'http://localhost:3000');
  assert.equal(ok.headers.get('x-powered-by'), null);
  const other = await call('/health', { headers: { Origin: 'https://evil.example' } });
  assert.equal(other.headers.get('access-control-allow-origin'), null);
});

test('write routes are rate limited', async () => {
  let last;
  for (let i = 0; i < 31; i += 1) {
    last = await call('/newsletter', { method: 'POST', body: { email: 'a@example.com' } });
  }
  assert.equal(last.status, 429);
});

test('production requires a token secret', () => {
  assert.throws(() => loadConfig({ NODE_ENV: 'production' }), /TOKEN_SECRET/);
});
