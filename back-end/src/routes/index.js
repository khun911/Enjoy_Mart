const { Router } = require('express');
const { catalogRoutes } = require('./catalog');
const { orderRoutes } = require('./orders');
const { authRoutes } = require('./auth');
const { engagementRoutes } = require('./engagement');
const { adminRoutes } = require('./admin');

function apiRoutes(deps) {
  const { store } = deps;
  const router = Router();

  router.get('/health', async (req, res) => {
    const timestamp = new Date().toISOString();
    try {
      await store.ping();
      res.json({ status: 'OK', database: store.kind, timestamp });
    } catch {
      res.status(503).json({ status: 'DEGRADED', database: store.kind, timestamp });
    }
  });
  router.use(catalogRoutes(deps));
  router.use(engagementRoutes(deps));
  router.use('/auth', authRoutes(deps));
  router.use('/orders', orderRoutes(deps));
  router.use('/admin', adminRoutes(deps));

  return router;
}

module.exports = { apiRoutes };
