const { Router } = require('express');
const { publicOrder } = require('../services/orders');

function orderRoutes({ store, orders, auth, writeLimit }) {
  const router = Router();

  router.post('/quote', (req, res) => res.json({ data: orders.quote(req.body) }));

  router.post('/', writeLimit, (req, res) => {
    const order = orders.create(req.body, req.user);
    // The access token is returned once, so guests can look the order up later.
    res.status(201).json({ data: { ...publicOrder(order), accessToken: order.accessToken } });
  });

  router.get('/mine', auth.requireUser, (req, res) => {
    const mine = store.data.orders.filter((o) => o.userId === req.user.id);
    res.json({ data: mine.map(publicOrder).reverse() });
  });

  router.get('/:id', (req, res) => {
    const order = orders.findFor(req.params.id, { user: req.user, token: req.get('x-order-token') });
    res.json({ data: publicOrder(order) });
  });

  return router;
}

module.exports = { orderRoutes };
