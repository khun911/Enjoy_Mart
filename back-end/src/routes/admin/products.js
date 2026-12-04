const crypto = require('node:crypto');
const { Router } = require('express');
const { rules, optional, validate } = require('../../lib/validate');
const { badRequest, conflict } = require('../../lib/errors');

const SKU = /^[A-Z0-9][A-Z0-9-]{2,39}$/;

const sku = () => (value, field) => {
  const text = rules.string({ max: 40 })(value, field).toUpperCase();
  if (!SKU.test(text)) throw badRequest(`${field} may only use letters, numbers and dashes (3-40 characters)`);
  return text;
};

const productSchema = (categoryNames) => ({
  name: rules.string({ max: 150 }),
  category: rules.oneOf(categoryNames),
  price: rules.number({ min: 0.01 }),
  stock: rules.number({ min: 0, max: 1_000_000, integer: true }),
  image: rules.imageUrl(),
  sku: optional(sku()),
  originalPrice: optional(rules.number({ min: 0.01 })),
  brand: optional(rules.string({ max: 80 })),
  description: optional(rules.string({ max: 1000 })),
  badge: optional(rules.string({ max: 50 })),
  isFeatured: optional(rules.boolean()),
  isBestSeller: optional(rules.boolean()),
});

function productRoutes({ store, catalog, audit }) {
  const router = Router();
  const { data } = store;
  const schema = () => productSchema(data.categories.map((c) => c.name));

  const assertSkuFree = (value, ownId) => {
    if (value && data.products.some((p) => p.sku === value && p.id !== ownId)) throw conflict(`SKU ${value} is already used`);
  };
  const commit = () => {
    catalog.reindex();
    store.save();
  };

  router.get('/', (req, res) => res.json(catalog.search(req.query, { admin: true })));

  router.post('/', (req, res) => {
    const input = validate(schema(), req.body);
    const id = `p-${crypto.randomUUID()}`;
    input.sku ??= `EM-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    assertSkuFree(input.sku);
    const product = { id, ...input };
    data.products.push(product);
    commit();
    audit.record(req, { action: 'product.create', target: id, detail: product.name });
    res.status(201).json({ data: catalog.toAdmin(product) });
  });

  router.patch('/:id', (req, res) => {
    const product = catalog.getProduct(req.params.id);
    const changes = validate(schema(), req.body, { partial: true });
    if (Object.keys(changes).length === 0) throw badRequest('No valid fields to update');
    assertSkuFree(changes.sku, product.id);
    Object.assign(product, changes);
    commit();
    audit.record(req, { action: 'product.update', target: product.id, detail: Object.keys(changes).join(', ') });
    res.json({ data: catalog.toAdmin(product) });
  });

  router.delete('/:id', (req, res) => {
    const product = catalog.getProduct(req.params.id);
    data.products.splice(data.products.indexOf(product), 1);
    commit();
    audit.record(req, { action: 'product.delete', target: product.id, detail: product.name });
    res.status(204).end();
  });

  return router;
}

module.exports = { productRoutes };
