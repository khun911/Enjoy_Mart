const crypto = require('node:crypto');
const { Router } = require('express');
const { rules, optional, validate } = require('../lib/validate');
const { badRequest, notFound } = require('../lib/errors');
const { publicOrder } = require('../services/orders');

const productSchema = (categoryNames) => ({
  name: rules.string({ max: 150 }),
  category: rules.oneOf(categoryNames),
  price: rules.number({ min: 0.01 }),
  image: rules.imageUrl(),
  originalPrice: optional(rules.number({ min: 0.01 })),
  brand: optional(rules.string({ max: 80 })),
  description: optional(rules.string({ max: 1000 })),
  badge: optional(rules.string({ max: 50 })),
  inStock: optional(rules.boolean()),
  isFeatured: optional(rules.boolean()),
  isBestSeller: optional(rules.boolean()),
});

function adminRoutes({ store, catalog, orders, auth }) {
  const router = Router();
  const { data } = store;
  const schema = () => productSchema(data.categories.map((c) => c.name));

  const commitProducts = () => {
    catalog.reindex();
    store.save();
  };

  router.use(auth.requireAdmin);

  router.get('/stats', (req, res) => {
    const active = data.orders.filter((o) => o.status !== 'Cancelled');
    const cents = active
      .filter((o) => o.paymentStatus === 'paid')
      .reduce((sum, o) => sum + Math.round(o.total * 100), 0);
    res.json({
      data: {
        products: data.products.length,
        orders: data.orders.length,
        openOrders: active.filter((o) => o.status !== 'Delivered').length,
        paidRevenue: cents / 100,
        customers: data.users.filter((u) => u.role === 'customer').length,
        subscribers: data.subscribers.length,
        pendingReviews: data.reviews.filter((r) => r.status === 'Pending').length,
      },
    });
  });

  router.post('/products', (req, res) => {
    const input = validate(schema(), req.body);
    const product = { id: `p-${crypto.randomUUID()}`, inStock: true, ...input };
    data.products.push(product);
    commitProducts();
    res.status(201).json({ data: product });
  });

  router.patch('/products/:id', (req, res) => {
    const product = catalog.getProduct(req.params.id);
    const changes = validate(schema(), req.body, { partial: true });
    if (Object.keys(changes).length === 0) throw badRequest('No valid fields to update');
    Object.assign(product, changes);
    commitProducts();
    res.json({ data: product });
  });

  router.delete('/products/:id', (req, res) => {
    const product = catalog.getProduct(req.params.id);
    data.products.splice(data.products.indexOf(product), 1);
    commitProducts();
    res.status(204).end();
  });

  router.get('/orders', (req, res) => res.json({ data: data.orders.map(publicOrder).reverse() }));
  router.patch('/orders/:id', (req, res) => {
    res.json({ data: publicOrder(orders.updateStatus(req.params.id, req.body)) });
  });

  router.get('/messages', (req, res) => res.json({ data: [...data.messages].reverse() }));
  router.get('/reviews', (req, res) => res.json({ data: [...data.reviews].reverse() }));

  router.patch('/reviews/:id', (req, res) => {
    const { status } = validate({ status: rules.oneOf(['Published', 'Pending', 'Flagged']) }, req.body);
    const review = data.reviews.find((r) => r.id === req.params.id);
    if (!review) throw notFound('Review not found');
    review.status = status;
    store.save();
    res.json({ data: review });
  });

  return router;
}

module.exports = { adminRoutes };
