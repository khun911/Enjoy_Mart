const fs = require('node:fs');
const path = require('node:path');
const seed = require('../../../database/seed.json');
const { sha256 } = require('./security');

const emptyDb = () => ({
  ...structuredClone(seed),
  users: [],
  orders: [],
  subscribers: [],
  messages: [],
  sessions: [],
  audit: [],
});

/** Brings data saved by an older version up to date. Safe to run on every start. */
function migrate(data) {
  data.sessions ??= [];
  data.audit ??= [];
  for (const product of data.products) {
    product.stock ??= product.inStock === false ? 0 : 50;
    product.sku ??= `EM-${String(product.id).toUpperCase()}`;
    delete product.inStock; // Now worked out from stock.
  }
  for (const order of data.orders) {
    if (order.accessToken) {
      order.accessTokenHash = sha256(order.accessToken);
      delete order.accessToken;
    }
  }
  for (const message of data.messages) message.status ??= 'new';
  return data;
}

/**
 * Small JSON-file database: reads come from memory, writes are saved atomically.
 * The file holds password hashes, so it is created readable by the owner only.
 * Good for development and demos. Use PostgreSQL (DATABASE_URL) for real deployments.
 */
function createJsonStore(file) {
  const exists = fs.existsSync(file);
  const data = migrate(exists ? JSON.parse(fs.readFileSync(file, 'utf8')) : emptyDb());

  function save() {
    fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
    const tmp = `${file}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(data), { mode: 0o600 });
    fs.renameSync(tmp, file);
  }

  save();
  return { kind: 'json', data, save, flush: async () => {}, ping: async () => {}, close: async () => {} };
}

/** PostgreSQL when DATABASE_URL is set, otherwise the JSON file. */
async function createStore(config) {
  if (!config.database.url) return createJsonStore(config.dbFile);
  const { createPostgresStore } = require('./postgres');
  return createPostgresStore({ ...config.database, initial: migrate(emptyDb()) });
}

module.exports = { createStore, createJsonStore, migrate, emptyDb };
