const { Router } = require('express');
const { rules, validate } = require('../../lib/validate');
const { publicUser } = require('../../services/users');

/** Sign-in for the admin website. The session lives in an HttpOnly cookie, out of reach of page scripts. */
function sessionRoutes({ auth, sessions, accounts, audit, limits }) {
  const router = Router();

  router.post('/', limits.auth, async (req, res) => {
    const { email, password } = validate(
      { email: rules.email(), password: rules.string({ max: 128 }) },
      req.body,
    );
    let user;
    try {
      user = await accounts.authenticate({ email, password, ip: req.ip, role: 'admin' });
    } catch (error) {
      if (error.status === 401) audit.record(req, { action: 'admin.login_failed', actor: { email } });
      throw error;
    }
    const { token, ttlSeconds, expiresAt } = sessions.create(user, { ip: req.ip, userAgent: req.get('user-agent') });
    sessions.setCookie(res, token, ttlSeconds);
    audit.record(req, { action: 'admin.login', actor: user });
    res.json({ data: { user: publicUser(user), expiresAt } });
  });

  router.get('/', auth.requireAdmin, (req, res) => res.json({ data: { user: publicUser(req.user) } }));

  router.delete('/', auth.requireAdmin, (req, res) => {
    sessions.revoke(req.sessionToken);
    sessions.clearCookie(res);
    audit.record(req, { action: 'admin.logout' });
    res.status(204).end();
  });

  return router;
}

module.exports = { sessionRoutes };
