const { readToken } = require('../lib/security');
const { unauthorized, forbidden } = require('../lib/errors');

function createAuth({ store, config }) {
  /** Sets req.user when a valid token is sent. A bad token is rejected. */
  function identify(req, res, next) {
    const header = req.get('authorization');
    if (!header) return next();
    const [scheme, token] = header.split(' ');
    const payload = scheme === 'Bearer' && token ? readToken(token, config.tokenSecret) : null;
    const user = payload && store.data.users.find((u) => u.id === payload.sub);
    if (!user) return next(unauthorized('Invalid or expired token'));
    req.user = user;
    return next();
  }

  const requireUser = (req, res, next) => next(req.user ? undefined : unauthorized());

  const requireAdmin = (req, res, next) => {
    if (!req.user) return next(unauthorized());
    return next(req.user.role === 'admin' ? undefined : forbidden());
  };

  return { identify, requireUser, requireAdmin };
}

module.exports = { createAuth };
