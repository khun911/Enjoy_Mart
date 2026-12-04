const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { startServer } = require('./helpers');

let api;
before(async () => { api = await startServer(); });
after(() => api.close());

const credentials = (email, password = 'secret-pass-1') => ({ email, password });

test('register ignores a requested role and never returns the password hash', async () => {
  const body = { name: 'Dara', email: 'Dara@Example.com', password: 'secret-pass-1', role: 'admin' };
  const res = await api.call('/auth/register', { method: 'POST', body });
  assert.equal(res.status, 201);
  assert.equal(res.body.data.user.role, 'customer');
  assert.equal(res.body.data.user.email, 'dara@example.com');
  assert.equal(JSON.stringify(res.body).includes('passwordHash'), false);
  assert.equal((await api.call('/auth/register', { method: 'POST', body })).status, 409);
  assert.equal((await api.call('/auth/register', { method: 'POST', body: { ...body, email: 'x@example.com', password: 'short' } })).status, 400);
});

test('login gives the same answer for a wrong password and an unknown email', async () => {
  const wrong = await api.call('/auth/login', { method: 'POST', body: credentials('dara@example.com', 'wrong-password') });
  const unknown = await api.call('/auth/login', { method: 'POST', body: credentials('ghost@example.com') });
  assert.equal(wrong.status, 401);
  assert.equal(unknown.status, 401);
  assert.equal(wrong.body.error.message, unknown.body.error.message);
});

test('a token works until the user signs out', async () => {
  const login = await api.call('/auth/login', { method: 'POST', body: credentials('dara@example.com') });
  const { token } = login.body.data;
  assert.equal((await api.call('/auth/me', { token })).body.data.email, 'dara@example.com');
  assert.equal((await api.call('/auth/logout', { method: 'POST', token })).status, 204);
  assert.equal((await api.call('/auth/me', { token })).status, 401);
});

test('stored sessions hold a hash, never the token itself', async () => {
  const { token } = (await api.call('/auth/login', { method: 'POST', body: credentials('dara@example.com') })).body.data;
  assert.equal(JSON.stringify(api.store.data.sessions).includes(token), false);
});

test('bad, forged and expired tokens are rejected', async () => {
  const { token } = (await api.call('/auth/login', { method: 'POST', body: credentials('dara@example.com') })).body.data;
  assert.equal((await api.call('/auth/me', { token: `${token}x` })).status, 401);
  assert.equal((await api.call('/auth/me', { headers: { Authorization: 'Basic abc' } })).status, 401);
  assert.equal((await api.call('/auth/me', { headers: { Authorization: 'Bearer' } })).status, 401);
  assert.equal((await api.call('/auth/me')).status, 401);

  for (const session of api.store.data.sessions) session.expiresAt = Date.now() - 1;
  assert.equal((await api.call('/auth/me', { token })).status, 401);
});

test('five wrong passwords lock that email and address, even for the right password', async () => {
  await api.customer('lock@example.com');
  for (let i = 0; i < 5; i += 1) {
    const res = await api.call('/auth/login', { method: 'POST', body: credentials('lock@example.com', 'nope-nope-1') });
    assert.equal(res.status, 401);
  }
  const locked = await api.call('/auth/login', { method: 'POST', body: credentials('lock@example.com') });
  assert.equal(locked.status, 429);
  assert.match(locked.body.error.message, /Too many sign-in attempts/);
  // Other accounts are not affected.
  assert.equal((await api.call('/auth/login', { method: 'POST', body: credentials('dara@example.com') })).status, 200);
});

test('parallel guesses cannot beat the lockout', async () => {
  await api.customer('burst@example.com');
  const attempts = await Promise.all(Array.from({ length: 12 }, () =>
    api.call('/auth/login', { method: 'POST', body: credentials('burst@example.com', 'nope-nope-1') })));
  assert.equal(attempts.filter((r) => r.status === 401).length, 5);
  assert.equal(attempts.filter((r) => r.status === 429).length, 7);
});

test('a user keeps at most ten sessions', async () => {
  await api.customer('many@example.com');
  const tokens = [];
  for (let i = 0; i < 12; i += 1) {
    tokens.push((await api.call('/auth/login', { method: 'POST', body: credentials('many@example.com') })).body.data.token);
  }
  assert.equal(api.store.data.sessions.filter((s) => s.userId === api.store.data.users.find((u) => u.email === 'many@example.com').id).length, 10);
  assert.equal((await api.call('/auth/me', { token: tokens[0] })).status, 401);
  assert.equal((await api.call('/auth/me', { token: tokens[11] })).status, 200);
});

test('sign-in routes are rate limited per address', async () => {
  const limited = await startServer({ AUTH_RATE_LIMIT: '3' });
  try {
    const codes = [];
    for (let i = 0; i < 4; i += 1) {
      codes.push((await limited.call('/auth/login', { method: 'POST', body: credentials(`u${i}@example.com`) })).status);
    }
    assert.deepEqual(codes, [401, 401, 401, 429]);
  } finally {
    await limited.close();
  }
});

test('reviews need a signed-in user and wait for approval', async () => {
  const review = { productId: 'fp-2', rating: 5, comment: 'Works very well' };
  assert.equal((await api.call('/reviews', { method: 'POST', body: review })).status, 401);
  const { token } = await api.customer('reviewer@example.com');
  assert.equal((await api.call('/reviews', { method: 'POST', body: review, token })).body.data.status, 'Pending');
  assert.equal((await api.call('/reviews', { method: 'POST', body: review, token })).status, 409);
  const published = (await api.call('/reviews')).body.data;
  assert.equal(published.some((r) => r.comment === review.comment), false);
});
