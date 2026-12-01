const { badRequest, notFound } = require('../lib/errors');

const SORTERS = {
  featured: null,
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
  rating: (a, b) => (b.rating || 0) - (a.rating || 0),
};

function readText(query, name) {
  const value = query[name];
  if (value === undefined) return '';
  if (typeof value !== 'string' || value.length > 100) throw badRequest(`Invalid ${name}`);
  return value.trim().toLowerCase();
}

function readNumber(query, name, fallback, { min = 0, max = Number.MAX_SAFE_INTEGER } = {}) {
  if (query[name] === undefined) return fallback;
  const value = typeof query[name] === 'string' && query[name] !== '' ? Number(query[name]) : NaN;
  if (!Number.isFinite(value) || value < min || value > max) throw badRequest(`Invalid ${name}`);
  return value;
}

function createCatalog(store) {
  const { data } = store;
  let index;

  /** Rebuilds the id lookup after any product change. */
  function reindex() {
    index = new Map(data.products.map((p) => [p.id, p]));
  }
  reindex();

  function search(query) {
    const q = readText(query, 'q');
    const category = readText(query, 'category');
    const brand = readText(query, 'brand');
    const collection = readText(query, 'collection');
    const sort = readText(query, 'sort') || 'featured';
    const minPrice = readNumber(query, 'minPrice', 0);
    const maxPrice = readNumber(query, 'maxPrice', Infinity);
    const page = Math.floor(readNumber(query, 'page', 1, { min: 1 }));
    const limit = Math.floor(readNumber(query, 'limit', 20, { min: 1, max: 100 }));

    if (!Object.hasOwn(SORTERS, sort)) throw badRequest(`sort must be one of: ${Object.keys(SORTERS).join(', ')}`);
    if (collection && !['featured', 'bestsellers'].includes(collection)) {
      throw badRequest('collection must be featured or bestSellers');
    }

    // A category can be given as its id ("home") or its name ("Home & Living").
    const categoryName = data.categories.find((c) => c.id === category)?.name.toLowerCase() || category;

    const matches = data.products.filter((p) =>
      (!q || `${p.name} ${p.brand || ''} ${p.category}`.toLowerCase().includes(q))
      && (!categoryName || p.category.toLowerCase() === categoryName)
      && (!brand || p.brand?.toLowerCase() === brand)
      && (collection !== 'featured' || p.isFeatured)
      && (collection !== 'bestsellers' || p.isBestSeller)
      && p.price >= minPrice
      && p.price <= maxPrice);

    if (SORTERS[sort]) matches.sort(SORTERS[sort]);

    return {
      data: matches.slice((page - 1) * limit, page * limit),
      meta: { page, limit, total: matches.length, pages: Math.ceil(matches.length / limit) },
    };
  }

  function getProduct(id) {
    const product = index.get(id);
    if (!product) throw notFound('Product not found');
    return product;
  }

  /** Anything that can be put in a cart: a product or a flash deal. */
  function findSellable(id) {
    const product = index.get(id);
    if (product) return product;
    const deal = data.deals.find((d) => d.id === id);
    return deal && { ...deal, price: deal.discountPrice, inStock: true };
  }

  const categories = () => data.categories.map((c) => ({
    ...c,
    productCount: data.products.filter((p) => p.category === c.name).length,
  }));

  return { search, getProduct, findSellable, categories, reindex };
}

module.exports = { createCatalog };
