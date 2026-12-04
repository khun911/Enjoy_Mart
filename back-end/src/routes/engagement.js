const crypto = require('node:crypto');
const { Router } = require('express');
const { rules, validate } = require('../lib/validate');
const { conflict } = require('../lib/errors');
const { publicCache } = require('../middleware/http');

const publicReview = ({ userId, ...review }) => review;

/** Newsletter, contact form and product reviews. */
function engagementRoutes({ store, catalog, auth, limits }) {
  const router = Router();
  const { data } = store;

  router.post('/newsletter', limits.write, (req, res) => {
    const { email } = validate({ email: rules.email() }, req.body);
    if (!data.subscribers.some((s) => s.email === email)) {
      data.subscribers.push({ email, createdAt: new Date().toISOString() });
      store.save();
    }
    // Same reply either way, so nobody can test who is subscribed.
    res.status(201).json({ data: { subscribed: true } });
  });

  router.post('/contact', limits.write, (req, res) => {
    const message = validate({
      name: rules.string({ max: 100 }),
      email: rules.email(),
      subject: rules.string({ max: 150 }),
      message: rules.string({ min: 5, max: 3000 }),
    }, req.body);
    const saved = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), status: 'new', ...message };
    data.messages.push(saved);
    store.save();
    res.status(201).json({ data: { id: saved.id } });
  });

  router.get('/reviews', publicCache(60), (req, res) => {
    const { productId } = req.query;
    const reviews = data.reviews.filter(
      (r) => r.status === 'Published' && (!productId || r.productId === productId),
    );
    res.json({ data: reviews.map(publicReview) });
  });

  router.post('/reviews', limits.write, auth.requireUser, (req, res) => {
    const { productId, rating, comment } = validate({
      productId: rules.string({ max: 60 }),
      rating: rules.number({ min: 1, max: 5, integer: true }),
      comment: rules.string({ min: 5, max: 2000 }),
    }, req.body);
    const product = catalog.getProduct(productId);
    if (data.reviews.some((r) => r.userId === req.user.id && r.productId === productId)) {
      throw conflict('You already reviewed this product');
    }
    const review = {
      id: crypto.randomUUID(),
      userId: req.user.id,
      clientName: req.user.name,
      productId,
      productName: product.name,
      rating,
      comment,
      date: new Date().toISOString(),
      verifiedPurchase: data.orders.some((o) => o.userId === req.user.id
        && o.status === 'Delivered'
        && o.items.some((i) => i.id === productId)),
      status: 'Pending',
    };
    data.reviews.push(review);
    store.save();
    res.status(201).json({ data: publicReview(review) });
  });

  return router;
}

module.exports = { engagementRoutes };
