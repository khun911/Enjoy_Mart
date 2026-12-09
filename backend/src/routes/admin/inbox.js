const { Router } = require('express');
const { rules, validate } = require('../../lib/validate');
const { notFound } = require('../../lib/errors');
const { readText, readChoice, paginate } = require('../../lib/query');

const MESSAGE_STATUSES = ['new', 'read', 'archived'];
const REVIEW_STATUSES = ['Published', 'Pending', 'Flagged'];

/** Contact-form messages and product reviews waiting for a person to look at them. */
function inboxRoutes({ store, audit }) {
  const router = Router();
  const { data } = store;

  const find = (list, id, label) => {
    const item = list.find((entry) => entry.id === id);
    if (!item) throw notFound(`${label} not found`);
    return item;
  };

  router.get('/messages', (req, res) => {
    const status = readChoice(req.query, 'status', MESSAGE_STATUSES);
    const q = readText(req.query, 'q');
    const matches = data.messages
      .filter((m) => (!status || m.status === status)
        && (!q || `${m.name} ${m.email} ${m.subject} ${m.message}`.toLowerCase().includes(q)))
      .reverse();
    res.json(paginate(matches, req.query));
  });

  router.patch('/messages/:id', (req, res) => {
    const { status } = validate({ status: rules.oneOf(MESSAGE_STATUSES) }, req.body);
    const message = find(data.messages, req.params.id, 'Message');
    message.status = status;
    store.save();
    res.json({ data: message });
  });

  router.get('/reviews', (req, res) => {
    const status = readChoice(req.query, 'status', REVIEW_STATUSES);
    const matches = data.reviews.filter((r) => !status || r.status === status).reverse();
    res.json(paginate(matches, req.query));
  });

  router.patch('/reviews/:id', (req, res) => {
    const { status } = validate({ status: rules.oneOf(REVIEW_STATUSES) }, req.body);
    const review = find(data.reviews, req.params.id, 'Review');
    review.status = status;
    audit.record(req, { action: 'review.moderate', target: review.id, detail: `${review.productName}: ${status}` });
    res.json({ data: review });
  });

  return router;
}

module.exports = { inboxRoutes };
