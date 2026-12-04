const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { startServer, guestOrder, WEB } = require('./helpers');

let api;
let session;
before(async () => {
  api = await startServer();
  session = await api.adminSession();
});
after(() => api.close());

const placeOrder = async (items, extra) => (await api.call('/orders', { method: 'POST', body: guestOrder(items, extra) })).body.data;

test('admin sign-in sets an HttpOnly cookie and keeps the token out of the page', async () => {
  const setCookie = session.res.headers.getSetCookie()[0];
  assert.match(setCookie, /^em_session=/);
  assert.match(setCookie, /HttpOnly/i);
  assert.match(setCookie, /SameSite=Lax/i);
  assert.equal(session.res.status, 200);
  assert.equal(session.res.body.data.token, undefined);
  assert.equal(session.res.body.data.user.role, 'admin');
});

test('customers and strangers cannot use the admin area or its sign-in', async () => {
  const { token } = await api.customer();
  for (const path of ['/admin/overview', '/admin/products', '/admin/orders', '/admin/audit']) {
    assert.equal((await api.call(path)).status, 401, path);
    assert.equal((await api.call(path, { token })).status, 403, path);
  }
  const customerLogin = await api.call('/admin/session', { method: 'POST', body: { email: 'dara@example.com', password: 'secret-pass-1' } });
  const wrongPassword = await api.call('/admin/session', { method: 'POST', body: { email: 'admin@example.com', password: 'wrong-password' } });
  assert.equal(customerLogin.status, 401);
  assert.equal(customerLogin.body.error.message, wrongPassword.body.error.message);
});

test('cookie requests that change data must come from our website', async () => {
  const send = (origin) => api.call('/admin/orders/none', { method: 'PATCH', body: { status: 'Delivered' }, cookie: session.cookie, origin });
  assert.equal((await send(undefined)).status, 403);
  assert.equal((await send('https://evil.example')).status, 403);
  assert.equal((await send(WEB)).status, 404); // Allowed through, then the order does not exist.
  // Reading needs no origin.
  assert.equal((await api.call('/admin/session', { cookie: session.cookie })).status, 200);
});

test('overview reports sales, stock and the inbox', async () => {
  const order = await placeOrder([{ id: 'fp-2', quantity: 2 }]);
  await api.call('/contact', { method: 'POST', body: { name: 'A', email: 'a@example.com', subject: 'Hi', message: 'Hello there' } });
  const { data } = (await session.admin('/admin/overview')).body;

  assert.equal(data.kpis.orders, 1);
  assert.equal(data.kpis.openOrders, 1);
  assert.equal(data.kpis.paidRevenue, 0);
  assert.equal(data.kpis.unpaidOrdersValue, order.total);
  assert.equal(data.salesByDay.length, 14);
  assert.equal(data.salesByDay.at(-1).sales, order.total);
  assert.equal(data.ordersByStatus.Processing, 1);
  assert.equal(data.topProducts[0].id, 'fp-2');
  assert.equal(data.recentOrders[0].id, order.id);
  assert.equal(data.recentOrders[0].accessTokenHash, undefined);
  assert.ok(data.lowStock.every((p) => p.stock <= 10));
  assert.equal(data.kpis.outOfStock, api.store.data.products.filter((p) => p.stock <= 0).length);
  assert.equal(data.inbox.newMessages, 1);
});

test('orders: filter, search, page and follow the allowed status steps', async () => {
  const first = await placeOrder([{ id: 'fp-3', quantity: 1 }], { email: 'one@example.com' });
  await placeOrder([{ id: 'fp-3', quantity: 1 }], { email: 'two@example.com' });

  const all = (await session.admin('/admin/orders?limit=2')).body;
  assert.equal(all.data.length, 2);
  assert.ok(all.meta.total >= 3);
  assert.equal((await session.admin('/admin/orders?q=one@example')).body.data[0].id, first.id);
  assert.equal((await session.admin('/admin/orders?status=in%20transit')).body.meta.total, 0);
  assert.equal((await session.admin('/admin/orders?status=shipped')).status, 400);

  const patch = (body) => session.admin(`/admin/orders/${first.id}`, { method: 'PATCH', body });
  assert.equal((await patch({ status: 'Delivered' })).status, 409);
  assert.equal((await patch({ status: 'In Transit' })).status, 200);
  assert.equal((await patch({ paymentStatus: 'paid' })).body.data.paymentStatus, 'paid');
  assert.equal((await patch({})).status, 400);
  const { kpis } = (await session.admin('/admin/overview')).body.data;
  assert.equal(kpis.paidRevenue, first.total);
});

test('cancelling an order puts its items back in stock, once', async () => {
  const product = api.store.data.products.find((p) => p.id === 'fp-4');
  const before = product.stock;
  const order = await placeOrder([{ id: 'fp-4', quantity: 4 }]);
  assert.equal(product.stock, before - 4);

  const cancel = () => session.admin(`/admin/orders/${order.id}`, { method: 'PATCH', body: { status: 'Cancelled' } });
  assert.equal((await cancel()).status, 200);
  assert.equal(product.stock, before);
  assert.equal((await cancel()).status, 200); // Same status again changes nothing.
  assert.equal(product.stock, before);
  assert.equal((await session.admin(`/admin/orders/${order.id}`, { method: 'PATCH', body: { status: 'In Transit' } })).status, 409);
});

test('products: admin list shows stock; create, edit and delete work', async () => {
  const list = (await session.admin('/admin/products?stock=out')).body;
  assert.ok(list.data.length > 0);
  assert.ok(list.data.every((p) => p.stock === 0 && p.stockStatus === 'out' && p.sku));
  assert.equal((await session.admin('/admin/products?stock=plenty')).status, 400);

  const input = { name: 'Test Mug', category: 'Home & Living', price: 12, stock: 30, image: 'https://images.unsplash.com/x' };
  const created = await session.admin('/admin/products', { method: 'POST', body: { ...input, id: 'hijack', isAdmin: true } });
  assert.equal(created.status, 201);
  const { id, sku } = created.body.data;
  assert.match(id, /^p-/);
  assert.match(sku, /^EM-[0-9A-F]{6}$/);

  assert.equal((await session.admin('/admin/products', { method: 'POST', body: { ...input, sku } })).status, 409);
  assert.equal((await session.admin('/admin/products', { method: 'POST', body: { ...input, category: 'Nope' } })).status, 400);
  assert.equal((await session.admin('/admin/products', { method: 'POST', body: { ...input, image: 'http://x.example/a.png' } })).status, 400);
  assert.equal((await session.admin('/admin/products', { method: 'POST', body: { ...input, stock: -1 } })).status, 400);
  assert.equal((await session.admin('/admin/products', { method: 'POST', body: { ...input, sku: 'bad sku!' } })).status, 400);

  const edited = await session.admin(`/admin/products/${id}`, { method: 'PATCH', body: { price: 15, stock: 0, id: 'x' } });
  assert.equal(edited.body.data.price, 15);
  assert.equal(edited.body.data.stockStatus, 'out');
  assert.equal((await api.call(`/products/${id}`)).body.data.inStock, false);

  assert.equal((await session.admin(`/admin/products/${id}`, { method: 'DELETE' })).status, 204);
  assert.equal((await api.call(`/products/${id}`)).status, 404);
});

test('customers combine registered users and guest buyers', async () => {
  const { data } = (await session.admin('/admin/customers')).body;
  const guest = data.find((c) => c.email === 'one@example.com');
  assert.equal(guest.registered, false);
  assert.equal(guest.orders, 1);
  const registered = data.find((c) => c.email === 'dara@example.com');
  assert.equal(registered.registered, true);
  assert.equal(registered.orders, 0);
  assert.equal((await session.admin('/admin/customers?q=two@')).body.data.length, 1);
});

test('messages can be marked read and archived', async () => {
  const [message] = (await session.admin('/admin/messages?status=new')).body.data;
  assert.ok(message);
  const patch = (status) => session.admin(`/admin/messages/${message.id}`, { method: 'PATCH', body: { status } });
  assert.equal((await patch('read')).body.data.status, 'read');
  assert.equal((await patch('deleted')).status, 400);
  assert.equal((await session.admin('/admin/messages?status=new')).body.meta.total, 0);
  assert.equal((await session.admin('/admin/messages/missing', { method: 'PATCH', body: { status: 'read' } })).status, 404);
});

test('reviews can be approved and then appear in the shop', async () => {
  const { token } = await api.customer('reviewer@example.com');
  await api.call('/reviews', { method: 'POST', token, body: { productId: 'fp-2', rating: 4, comment: 'Solid purchase' } });
  const [pending] = (await session.admin('/admin/reviews?status=pending')).body.data;
  assert.equal(pending.comment, 'Solid purchase');
  await session.admin(`/admin/reviews/${pending.id}`, { method: 'PATCH', body: { status: 'Published' } });
  const published = (await api.call('/reviews?productId=fp-2')).body.data;
  assert.ok(published.some((r) => r.comment === 'Solid purchase'));
  assert.equal(published.every((r) => r.userId === undefined), true);
});

test('the audit log records who did what, newest first', async () => {
  await api.call('/admin/session', { method: 'POST', body: { email: 'admin@example.com', password: 'wrong-password' } });
  const { data } = (await session.admin('/admin/audit?limit=100')).body;
  const actions = data.map((e) => e.action);
  for (const action of ['admin.login', 'admin.login_failed', 'product.create', 'product.update', 'product.delete', 'order.update', 'review.moderate']) {
    assert.ok(actions.includes(action), action);
  }
  assert.equal(data[0].action, 'admin.login_failed');
  assert.equal(data.find((e) => e.action === 'product.create').actor, 'admin@example.com');
  assert.ok(data.every((e, i) => i === 0 || data[i - 1].at >= e.at));
});

test('signing out ends the session at once', async () => {
  const second = await api.adminSession('second@example.com');
  assert.equal((await second.admin('/admin/overview')).status, 200);
  assert.equal((await second.admin('/admin/session', { method: 'DELETE' })).status, 204);
  assert.equal((await second.admin('/admin/overview')).status, 401);
  // The first admin session is untouched.
  assert.equal((await session.admin('/admin/overview')).status, 200);
});
