const express = require('express');
const { createStore } = require('./lib/store');
const { createCatalog } = require('./services/catalog');
const { createOrders } = require('./services/orders');
const { createAuth } = require('./middleware/auth');
const http = require('./middleware/http');
const { apiRoutes } = require('./routes');

/** Builds the app without listening, so tests can run their own copy. */
function createApp(config) {
  const store = createStore(config.dbFile);
  const catalog = createCatalog(store);
  const orders = createOrders(store, catalog);
  const auth = createAuth({ store, config });

  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', config.trustProxy);

  app.use(http.securityHeaders);
  app.use(http.cors(config.corsOrigins));
  app.use(express.json({ limit: '32kb' }));

  app.get('/', (req, res) => res.json({ message: 'Welcome to Enjoy-Mart API 🛒', base: '/api/v1' }));
  app.use('/api/v1', auth.identify, apiRoutes({ store, config, catalog, orders, auth }));

  app.use(http.unknownRoute);
  app.use(http.errorHandler);

  return { app, store };
}

module.exports = { createApp };
