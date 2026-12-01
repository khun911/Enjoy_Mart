const { Router } = require('express');
const { rateLimit } = require('../middleware/http');
const { catalogRoutes } = require('./catalog');
const { orderRoutes } = require('./orders');
const { authRoutes } = require('./auth');
const { engagementRoutes } = require('./engagement');
const { adminRoutes } = require('./admin');

function apiRoutes(context) {
  const router = Router();
  const writeLimit = rateLimit({ windowMs: 10 * 60 * 1000, max: 30 });
  const deps = { ...context, writeLimit };

  router.get('/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
  });
  router.use(catalogRoutes(deps));
  router.use(engagementRoutes(deps));
  router.use('/auth', authRoutes(deps));
  router.use('/orders', orderRoutes(deps));
  router.use('/admin', adminRoutes(deps));

  return router;
}

module.exports = { apiRoutes };
