const express = require('express');
const { createStore } = require('./lib/store');
const { createLockout } = require('./lib/lockout');
const { createSessions } = require('./services/sessions');
const { createAccounts } = require('./services/accounts');
const { createAudit } = require('./services/audit');
const { createCatalog } = require('./services/catalog');
const { createOrders } = require('./services/orders');
const { createAuth } = require('./middleware/auth');
const http = require('./middleware/http');
const { apiRoutes } = require('./routes');

/** Builds the app without listening, so tests can run their own copy. */
async function createApp(config) {
  const store = await createStore(config);
  const sessions = createSessions(store, config);
  const catalog = createCatalog(store);
  const deps = {
    store,
    config,
    sessions,
    catalog,
    audit: createAudit(store),
    accounts: createAccounts({ store, lockout: createLockout() }),
    orders: createOrders(store, catalog),
    auth: createAuth({ sessions, config }),
    limits: { write: http.rateLimit(config.rateLimits.write), auth: http.rateLimit(config.rateLimits.auth) },
  };

  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', config.trustProxy);

  app.use(http.requestContext({ log: config.logRequests }));
  app.use(http.securityHeaders(config));
  app.use(http.cors(config.corsOrigins));
  app.use(express.json({ limit: '32kb' }));

  app.get('/', (req, res) => res.json({ message: 'Welcome to Enjoy-Mart API 🛒', base: '/api/v1' }));
  app.use('/api/v1', deps.auth.identify, apiRoutes(deps));

  app.use(http.unknownRoute);
  app.use(http.errorHandler);

  return { app, store };
}

module.exports = { createApp };
