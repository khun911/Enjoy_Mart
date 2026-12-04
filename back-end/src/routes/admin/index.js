const { Router } = require('express');
const { sessionRoutes } = require('./session');
const { insightRoutes } = require('./insights');
const { productRoutes } = require('./products');
const { orderRoutes } = require('./orders');
const { inboxRoutes } = require('./inbox');

/** Everything under /admin needs an admin session, except signing in. */
function adminRoutes(deps) {
  const router = Router();

  router.use('/session', sessionRoutes(deps));
  router.use(deps.auth.requireAdmin);
  router.use(insightRoutes(deps));
  router.use('/products', productRoutes(deps));
  router.use('/orders', orderRoutes(deps));
  router.use(inboxRoutes(deps));

  return router;
}

module.exports = { adminRoutes };
