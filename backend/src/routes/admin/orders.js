const { Router } = require('express');
const { adminOrder } = require('../../services/orders');

function orderRoutes({ orders, audit }) {
  const router = Router();

  router.get('/', (req, res) => res.json(orders.list(req.query)));
  router.get('/:id', (req, res) => res.json({ data: adminOrder(orders.find(req.params.id)) }));

  router.patch('/:id', (req, res) => {
    const { order, before } = orders.updateStatus(req.params.id, req.body);
    const changes = [
      order.status !== before.status && `status ${before.status} -> ${order.status}`,
      order.paymentStatus !== before.paymentStatus && `payment ${before.paymentStatus} -> ${order.paymentStatus}`,
    ].filter(Boolean);
    if (changes.length) audit.record(req, { action: 'order.update', target: order.id, detail: changes.join('; ') });
    res.json({ data: adminOrder(order) });
  });

  return router;
}

module.exports = { orderRoutes };
