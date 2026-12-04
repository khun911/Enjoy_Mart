const { Router } = require('express');
const { buildOverview, buildCustomers } = require('../../services/analytics');
const { readText, paginate } = require('../../lib/query');

/** Read-only dashboard data. */
function insightRoutes({ store, config }) {
  const router = Router();

  router.get('/overview', (req, res) => {
    res.json({ data: buildOverview(store.data, { timezone: config.timezone }) });
  });

  router.get('/customers', (req, res) => {
    const q = readText(req.query, 'q');
    const customers = buildCustomers(store.data)
      .filter((c) => !q || `${c.name || ''} ${c.email}`.toLowerCase().includes(q));
    res.json(paginate(customers, req.query));
  });

  router.get('/audit', (req, res) => {
    res.json(paginate([...store.data.audit].reverse(), req.query, { defaultLimit: 25 }));
  });

  return router;
}

module.exports = { insightRoutes };
