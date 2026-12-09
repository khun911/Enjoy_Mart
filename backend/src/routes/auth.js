const { Router } = require('express');
const { rules, validate } = require('../lib/validate');
const { createUser, publicUser } = require('../services/users');

function authRoutes({ store, auth, sessions, accounts, limits }) {
  const router = Router();

  const signIn = (req, user) => {
    const { token, expiresAt } = sessions.create(user, { ip: req.ip, userAgent: req.get('user-agent') });
    return { data: { user: publicUser(user), token, expiresAt } };
  };

  router.post('/register', limits.auth, async (req, res) => {
    const input = validate({
      name: rules.string({ max: 100 }),
      email: rules.email(),
      password: rules.string({ min: 8, max: 128 }),
    }, req.body);
    // Public sign-up always creates a customer, whatever the request says.
    res.status(201).json(signIn(req, await createUser(store, input)));
  });

  router.post('/login', limits.auth, async (req, res) => {
    const { email, password } = validate(
      { email: rules.email(), password: rules.string({ max: 128 }) },
      req.body,
    );
    const user = await accounts.authenticate({ email, password, ip: req.ip });
    res.json(signIn(req, user));
  });

  router.post('/logout', auth.requireUser, (req, res) => {
    sessions.revoke(req.sessionToken);
    sessions.clearCookie(res);
    res.status(204).end();
  });

  router.get('/me', auth.requireUser, (req, res) => res.json({ data: publicUser(req.user) }));

  return router;
}

module.exports = { authRoutes };
