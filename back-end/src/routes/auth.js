const crypto = require('node:crypto');
const { Router } = require('express');
const { rules, validate } = require('../lib/validate');
const { hashPassword, verifyPassword, createToken } = require('../lib/security');
const { conflict, unauthorized } = require('../lib/errors');
const { rateLimit } = require('../middleware/http');

const publicUser = ({ id, name, email, role }) => ({ id, name, email, role });

async function createUser(store, { name, email, password, role = 'customer' }) {
  const passwordHash = await hashPassword(password);
  // Checked after hashing so two simultaneous requests cannot both register.
  if (store.data.users.some((u) => u.email === email)) throw conflict('Email is already registered');
  const user = { id: crypto.randomUUID(), name, email, role, passwordHash };
  store.data.users.push(user);
  store.save();
  return user;
}

function authRoutes({ store, config, auth }) {
  const router = Router();
  const limit = rateLimit({ windowMs: 15 * 60 * 1000, max: 20 });
  // Compared against when the email is unknown, so both cases take the same time.
  const dummyHash = hashPassword(crypto.randomUUID());

  const session = (user) => ({
    data: {
      user: publicUser(user),
      token: createToken({ sub: user.id }, config.tokenSecret, config.tokenTtlSeconds),
    },
  });

  router.post('/register', limit, async (req, res) => {
    const input = validate({
      name: rules.string({ max: 100 }),
      email: rules.email(),
      password: rules.string({ min: 8, max: 128 }),
    }, req.body);
    res.status(201).json(session(await createUser(store, input)));
  });

  router.post('/login', limit, async (req, res) => {
    const { email, password } = validate(
      { email: rules.email(), password: rules.string({ max: 128 }) },
      req.body,
    );
    const user = store.data.users.find((u) => u.email === email);
    const matches = await verifyPassword(password, user?.passwordHash || (await dummyHash));
    if (!user || !matches) throw unauthorized('Wrong email or password');
    res.json(session(user));
  });

  router.get('/me', auth.requireUser, (req, res) => res.json({ data: publicUser(req.user) }));

  return router;
}

module.exports = { authRoutes, createUser };
