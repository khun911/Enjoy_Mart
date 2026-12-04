const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { startServer, guestOrder } = require('./helpers');

let api;
before(async () => { api = await startServer(); });
after(() => api.close());

test('health check', async () => {
  const res = await api.call('/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'OK');
});

test('products: filter, sort, paginate and cache', async () => {
  const url = '/products?category=electronics&sort=price-asc&limit=3';
  const res = await api.call(url);
  assert.equal(res.status, 200);
  assert.equal(res.body.data.length, 3);
  assert.ok(res.body.data.every((p) => p.category === 'Electronics'));
  assert.ok(res.body.data[0].price <= res.body.data[1].price);
  assert.match(res.headers.get('cache-control'), /max-age=60/);
  const again = await fetch(api.base + url, { headers: { 'If-None-Match': res.headers.get('etag'), 'Cache-Control': 'max-age=0' } });
  assert.equal(again.status, 304);
});

test('products: shoppers see availability but never stock counts or SKUs', async () => {
  const { data } = (await api.call('/products?limit=100')).body;
  assert.ok(data.length > 0);
  for (const product of data) {
    assert.equal(typeof product.inStock, 'boolean');
    assert.equal(product.stock, undefined);
    assert.equal(product.sku, undefined);
  }
  assert.ok(data.some((p) => p.inStock === false));
});

test('products: search and bad input', async () => {
  assert.ok((await api.call('/products?q=sony')).body.meta.total > 0);
  for (const query of ['limit=1000', 'sort=__proto__', 'q=a&q=b', 'page=abc', 'minPrice=']) {
    assert.equal((await api.call(`/products?${query}`)).status, 400, query);
  }
  assert.equal((await api.call('/products/nope')).status, 404);
});

test('categories, deals and published reviews', async () => {
  assert.equal((await api.call('/categories')).body.data.length, 9);
  assert.equal((await api.call('/deals')).body.data.length, 4);
  const reviews = (await api.call('/reviews')).body.data;
  assert.ok(reviews.every((r) => r.status === 'Published' && !r.clientEmail));
});

test('order totals are calculated by the server', async () => {
  const items = [{ id: 'fp-2', quantity: 2, price: 0.01 }];
  const res = await api.call('/orders/quote', { method: 'POST', body: { items, promoCode: 'enjoy20' } });
  assert.equal(res.status, 200);
  const q = res.body.data;
  assert.deepEqual([q.subtotal, q.discount, q.shipping, q.tax, q.total], [498, 99.6, 0, 31.87, 430.27]);
});

test('flash deals use the deal price; small orders pay shipping', async () => {
  const res = await api.call('/orders/quote', { method: 'POST', body: { items: [{ id: 'deal-4', quantity: 1 }] } });
  assert.deepEqual([res.body.data.subtotal, res.body.data.shipping], [49, 9.99]);
});

test('invalid orders are rejected', async () => {
  const bad = [
    guestOrder([]),
    guestOrder([{ id: 'fp-2', quantity: -1 }]),
    guestOrder([{ id: 'fp-2', quantity: 60 }, { id: 'fp-2', quantity: 60 }]),
    guestOrder([{ id: 'ghost', quantity: 1 }]),
    guestOrder(undefined, { promoCode: 'FREE' }),
    guestOrder(undefined, { email: 'nope' }),
  ];
  for (const body of bad) {
    assert.equal((await api.call('/orders', { method: 'POST', body })).status, 400);
  }
});

test('stock: orders reduce it and cannot oversell', async () => {
  const product = api.store.data.products.find((p) => p.id === 'fp-2');
  const before = product.stock;
  const created = await api.call('/orders', { method: 'POST', body: guestOrder([{ id: 'fp-2', quantity: 3 }]) });
  assert.equal(created.status, 201);
  assert.equal(product.stock, before - 3);

  const tooMany = await api.call('/orders', { method: 'POST', body: guestOrder([{ id: 'fp-2', quantity: product.stock + 1 }]) });
  assert.equal(tooMany.status, 409);
  assert.match(tooMany.body.error.message, /Only \d+ left/);
  assert.equal(product.stock, before - 3);

  const soldOut = api.store.data.products.find((p) => p.stock === 0);
  const res = await api.call('/orders', { method: 'POST', body: guestOrder([{ id: soldOut.id, quantity: 1 }]) });
  assert.equal(res.status, 409);
  assert.match(res.body.error.message, /out of stock/);
});

test('a guest order is private to the token holder', async () => {
  const created = await api.call('/orders', { method: 'POST', body: guestOrder() });
  assert.equal(created.status, 201);
  assert.equal(created.body.data.paymentStatus, 'pending');
  const { id, accessToken } = created.body.data;
  assert.equal((await api.call(`/orders/${id}`)).status, 404);
  assert.equal((await api.call(`/orders/${id}`, { headers: { 'X-Order-Token': 'wrong' } })).status, 404);
  const seen = await api.call(`/orders/${id}`, { headers: { 'X-Order-Token': accessToken } });
  assert.equal(seen.status, 200);
  assert.equal(seen.body.data.accessToken, undefined);
  assert.equal(seen.body.data.accessTokenHash, undefined);
});

test('newsletter and contact are saved', async () => {
  for (let i = 0; i < 2; i += 1) {
    assert.equal((await api.call('/newsletter', { method: 'POST', body: { email: 'a@example.com' } })).status, 201);
  }
  const msg = { name: 'A', email: 'a@example.com', subject: 'Hi', message: 'Hello there' };
  assert.equal((await api.call('/contact', { method: 'POST', body: msg })).status, 201);
  assert.equal(api.store.data.subscribers.length, 1);
  assert.equal(api.store.data.messages.at(-1).status, 'new');
});

test('write routes are rate limited', async () => {
  const limited = await startServer({ WRITE_RATE_LIMIT: '3' });
  try {
    const codes = [];
    for (let i = 0; i < 4; i += 1) {
      codes.push((await limited.call('/newsletter', { method: 'POST', body: { email: 'a@example.com' } })).status);
    }
    assert.deepEqual(codes, [201, 201, 201, 429]);
  } finally {
    await limited.close();
  }
});
