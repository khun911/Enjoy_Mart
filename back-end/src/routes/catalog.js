const { Router } = require('express');
const { publicCache } = require('../middleware/http');

function catalogRoutes({ store, catalog }) {
  const router = Router();
  const cache = publicCache(60);

  router.get('/products', cache, (req, res) => res.json(catalog.search(req.query)));
  router.get('/products/:id', cache, (req, res) => {
    res.json({ data: catalog.toPublic(catalog.getProduct(req.params.id)) });
  });
  router.get('/categories', cache, (req, res) => res.json({ data: catalog.categories() }));
  router.get('/deals', cache, (req, res) => res.json({ data: store.data.deals }));

  return router;
}

module.exports = { catalogRoutes };
