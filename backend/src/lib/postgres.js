const fs = require('node:fs');
const path = require('node:path');
const { Pool, types } = require('pg');

const SCHEMA = fs.readFileSync(path.join(__dirname, '..', '..', '..', 'database', 'schema.sql'), 'utf8');
const SCHEMA_LOCK = 727001; // Stops two servers starting at once from creating tables twice.

/**
 * How each in-memory collection maps to tables. A column is [field, column, type].
 * Fields not listed are kept in the `extra` JSON column, so nothing is ever lost.
 */
const TABLES = [
  { collection: 'categories', table: 'categories', key: ['id', 'id'], extra: true, columns: [
    ['name', 'name', 'text'], ['badge', 'badge', 'text'], ['subgroups', 'subgroups', 'json'],
  ] },
  { collection: 'products', table: 'products', key: ['id', 'id'], extra: true, columns: [
    ['sku', 'sku', 'text'], ['name', 'name', 'text'], ['brand', 'brand', 'text'], ['category', 'category', 'text'],
    ['description', 'description', 'text'], ['price', 'price', 'num'], ['originalPrice', 'original_price', 'num'],
    ['rating', 'rating', 'num'], ['reviews', 'reviews', 'num'], ['badge', 'badge', 'text'],
    ['salesCount', 'sales_count', 'text'], ['image', 'image', 'text'], ['isFeatured', 'is_featured', 'bool'],
    ['isBestSeller', 'is_best_seller', 'bool'], ['features', 'features', 'json'], ['stock', 'stock', 'num'],
  ] },
  { collection: 'deals', table: 'deals', key: ['id', 'id'], extra: true, columns: [
    ['name', 'name', 'text'], ['category', 'category', 'text'], ['originalPrice', 'original_price', 'num'],
    ['discountPrice', 'discount_price', 'num'], ['discountPercent', 'discount_percent', 'num'],
    ['claimedPercent', 'claimed_percent', 'num'], ['image', 'image', 'text'],
  ] },
  { collection: 'users', table: 'users', key: ['id', 'id'], columns: [
    ['name', 'name', 'text'], ['email', 'email', 'text'], ['role', 'role', 'text'],
    ['passwordHash', 'password_hash', 'text'], ['createdAt', 'created_at', 'ts'],
  ] },
  { collection: 'orders', table: 'orders', key: ['id', 'id'], extra: true, columns: [
    ['accessTokenHash', 'access_token_hash', 'text'], ['userId', 'user_id', 'text'], ['createdAt', 'created_at', 'ts'],
    ['status', 'status', 'text'], ['paymentStatus', 'payment_status', 'text'], ['email', 'email', 'text'],
    ['name', 'name', 'text'], ['shippingAddress', 'shipping_address', 'text'],
    ['paymentMethod', 'payment_method', 'text'], ['promoCode', 'promo_code', 'text'],
    ['currency', 'currency', 'text'], ['subtotal', 'subtotal', 'num'], ['discount', 'discount', 'num'],
    ['shipping', 'shipping', 'num'], ['tax', 'tax', 'num'], ['total', 'total', 'num'],
  ], children: { field: 'items', table: 'order_items', fk: 'order_id', columns: [
    ['id', 'product_id', 'text'], ['name', 'name', 'text'], ['image', 'image', 'text'],
    ['price', 'price', 'num'], ['quantity', 'quantity', 'num'],
  ] } },
  { collection: 'sessions', table: 'sessions', key: ['id', 'id'], columns: [
    ['userId', 'user_id', 'text'], ['createdAt', 'created_at', 'epoch'], ['expiresAt', 'expires_at', 'epoch'],
    ['ip', 'ip', 'text'], ['userAgent', 'user_agent', 'text'],
  ] },
  { collection: 'audit', table: 'audit_log', key: ['id', 'id'], columns: [
    ['at', 'at', 'ts'], ['actorId', 'actor_id', 'text'], ['actor', 'actor', 'text'], ['action', 'action', 'text'],
    ['target', 'target', 'text'], ['detail', 'detail', 'text'], ['ip', 'ip', 'text'],
  ] },
  { collection: 'messages', table: 'messages', key: ['id', 'id'], columns: [
    ['name', 'name', 'text'], ['email', 'email', 'text'], ['subject', 'subject', 'text'],
    ['message', 'message', 'text'], ['status', 'status', 'text'], ['createdAt', 'created_at', 'ts'],
  ] },
  { collection: 'reviews', table: 'reviews', key: ['id', 'id'], columns: [
    ['userId', 'user_id', 'text'], ['clientName', 'client_name', 'text'], ['productId', 'product_id', 'text'],
    ['productName', 'product_name', 'text'], ['rating', 'rating', 'num'], ['comment', 'comment', 'text'],
    ['date', 'date', 'text'], ['verifiedPurchase', 'verified_purchase', 'bool'], ['status', 'status', 'text'],
  ] },
  { collection: 'subscribers', table: 'subscribers', key: ['email', 'email'], columns: [
    ['createdAt', 'created_at', 'ts'],
  ] },
];

const toDb = {
  text: (v) => v ?? null,
  num: (v) => v ?? null,
  // Missing flags mean false and missing lists mean empty, matching the column defaults.
  bool: (v) => v ?? false,
  json: (v) => JSON.stringify(v ?? []),
  ts: (v) => (v == null ? null : new Date(v)),
  epoch: (v) => (v == null ? null : new Date(v)),
};
const fromDb = {
  text: (v) => v,
  num: (v) => v,
  bool: (v) => v,
  json: (v) => v,
  ts: (v) => v.toISOString(),
  epoch: (v) => v.getTime(),
};

const quote = (name) => `"${name}"`;

/** Splits an object into column values plus the leftover fields (kept as JSON). */
function toRow(spec, object) {
  const known = new Set([spec.key[0], ...spec.columns.map(([field]) => field), spec.children?.field]);
  const values = [object[spec.key[0]], ...spec.columns.map(([field, , type]) => toDb[type](object[field]))];
  if (spec.extra) {
    const extra = Object.fromEntries(Object.entries(object).filter(([field]) => !known.has(field)));
    values.push(JSON.stringify(extra));
  }
  const children = spec.children
    ? (object[spec.children.field] || []).map((child) => spec.children.columns.map(([field, , type]) => toDb[type](child[field])))
    : [];
  return { key: object[spec.key[0]], values, children };
}

function fromRow(spec, row, children) {
  const object = { ...(spec.extra ? row.extra : {}) };
  object[spec.key[0]] = row[spec.key[1]];
  for (const [field, column, type] of spec.columns) {
    if (row[column] != null) object[field] = fromDb[type](row[column]);
  }
  if (spec.children) {
    object[spec.children.field] = (children || []).map((child) => {
      const item = {};
      for (const [field, column, type] of spec.children.columns) {
        if (child[column] != null) item[field] = fromDb[type](child[column]);
      }
      return item;
    });
  }
  return object;
}

const insertSql = (spec) => {
  const columns = [spec.key[1], ...spec.columns.map(([, column]) => column), ...(spec.extra ? ['extra'] : [])];
  const placeholders = columns.map((_, i) => `$${i + 1}`);
  const updates = columns.slice(1).map((c) => `${quote(c)} = EXCLUDED.${quote(c)}`);
  return `INSERT INTO ${spec.table} (${columns.map(quote).join(', ')}) VALUES (${placeholders.join(', ')})
    ON CONFLICT (${quote(spec.key[1])}) DO UPDATE SET ${updates.join(', ')}`;
};

const childInsertSql = (spec) => {
  const { table, fk, columns } = spec.children;
  const names = [fk, 'line_no', ...columns.map(([, column]) => column)];
  return `INSERT INTO ${table} (${names.map(quote).join(', ')}) VALUES (${names.map((_, i) => `$${i + 1}`).join(', ')})`;
};

/**
 * PostgreSQL storage with the same interface as the JSON store.
 *
 * The data lives in real tables. A copy is kept in memory so the services stay fast
 * and simple; every change is written back in one transaction (only rows that changed).
 * Run a single server process: a second one would not see the first one's in-memory changes.
 */
async function createPostgresStore({ url, ssl = false, schema, initial }) {
  const pool = new Pool({
    connectionString: url,
    ssl: ssl ? { rejectUnauthorized: true } : undefined,
    max: 10,
    // Money columns come back as numbers (they are numeric(12,2), well inside safe range).
    types: { getTypeParser: (oid, format) => (oid === 1700 ? Number : types.getTypeParser(oid, format)) },
  });
  pool.on('error', (error) => console.error('PostgreSQL pool error:', error.message));

  // Make sure the schema exists; take a lock so parallel starts do not collide.
  const setup = await pool.connect();
  try {
    await setup.query('SELECT pg_advisory_lock($1)', [SCHEMA_LOCK]);
    if (schema) await setup.query(`CREATE SCHEMA IF NOT EXISTS ${quote(schema)}; SET search_path TO ${quote(schema)}`);
    await setup.query(SCHEMA);
  } finally {
    await setup.query('SELECT pg_advisory_unlock($1)', [SCHEMA_LOCK]).catch(() => {});
    setup.release();
  }

  const run = (client, sql, params) => client.query(sql, params);
  const withClient = async (fn) => {
    const client = await pool.connect();
    try {
      if (schema) await client.query(`SET search_path TO ${quote(schema)}`);
      return await fn(client);
    } finally {
      client.release();
    }
  };

  const persisted = new Map(); // collection -> Map(key -> signature)
  const data = {};

  async function load(client) {
    for (const spec of TABLES) {
      const { rows } = await run(client, `SELECT * FROM ${spec.table} ORDER BY seq`);
      let byParent = new Map();
      if (spec.children) {
        const { table, fk } = spec.children;
        const items = await run(client, `SELECT * FROM ${table} ORDER BY ${fk}, line_no`);
        for (const item of items.rows) {
          if (!byParent.has(item[fk])) byParent.set(item[fk], []);
          byParent.get(item[fk]).push(item);
        }
      }
      data[spec.collection] = rows.map((row) => fromRow(spec, row, byParent.get(row[spec.key[1]])));
      persisted.set(spec.collection, new Map(
        data[spec.collection].map((object) => [object[spec.key[0]], JSON.stringify(toRow(spec, object))]),
      ));
    }
  }

  /** Writes whatever changed since the last successful write. Returns the new signatures. */
  async function persist() {
    // Everything is measured now, in one go, so changes made during the write wait for the next one.
    const plan = TABLES.map((spec) => {
      const known = persisted.get(spec.collection);
      const seen = new Map();
      const upserts = [];
      for (const object of data[spec.collection]) {
        const row = toRow(spec, object);
        const signature = JSON.stringify(row);
        seen.set(row.key, signature);
        if (known.get(row.key) !== signature) upserts.push(row);
      }
      const removed = [...known.keys()].filter((key) => !seen.has(key));
      return { spec, seen, upserts, removed };
    });
    if (plan.every(({ upserts, removed }) => !upserts.length && !removed.length)) return;

    await withClient(async (client) => {
      await client.query('BEGIN');
      try {
        for (const { spec, removed } of [...plan].reverse()) {
          if (removed.length) await run(client, `DELETE FROM ${spec.table} WHERE ${quote(spec.key[1])} = ANY($1)`, [removed]);
        }
        for (const { spec, upserts } of plan) {
          if (!upserts.length) continue;
          const sql = insertSql(spec);
          for (const row of upserts) {
            await run(client, sql, row.values);
            if (spec.children) {
              await run(client, `DELETE FROM ${spec.children.table} WHERE ${quote(spec.children.fk)} = $1`, [row.key]);
              const childSql = childInsertSql(spec);
              for (const [index, child] of row.children.entries()) await run(client, childSql, [row.key, index + 1, ...child]);
            }
          }
        }
        await client.query('COMMIT');
      } catch (error) {
        await client.query('ROLLBACK').catch(() => {});
        throw error;
      }
    });
    for (const { spec, seen } of plan) persisted.set(spec.collection, seen);
  }

  await withClient(async (client) => {
    const seeded = await run(client, "SELECT 1 FROM meta WHERE key = 'seeded'");
    if (seeded.rowCount === 0) {
      // First start on an empty database: fill it from the starter data (or an import).
      for (const spec of TABLES) {
        data[spec.collection] = initial[spec.collection] ?? [];
        persisted.set(spec.collection, new Map());
      }
      await persist();
      await run(client, "INSERT INTO meta (key, value) VALUES ('seeded', now()::text) ON CONFLICT DO NOTHING");
    } else {
      await load(client);
    }
  });

  // Saves are queued one after another. A failed write is retried by the next save.
  let tail = Promise.resolve();
  let waiting = null;
  const schedule = () => {
    if (!waiting) {
      waiting = tail.then(() => {
        waiting = null;
        return persist();
      });
      tail = waiting.catch(() => {});
    }
    return waiting;
  };

  return {
    kind: 'postgres',
    data,
    /** Queues a write. Never throws; failures are logged and retried on the next save. */
    save() {
      schedule().catch((error) => console.error('Could not save to PostgreSQL:', error.message));
    },
    /** Resolves when everything changed so far is saved. Rejects if the write fails. */
    flush: schedule,
    ping: () => withClient((client) => client.query('SELECT 1')),
    async close() {
      try { await schedule(); } finally { await pool.end(); }
    },
  };
}

module.exports = { createPostgresStore, TABLES };
