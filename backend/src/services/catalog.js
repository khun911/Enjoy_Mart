const { badRequest, notFound } = require('../lib/errors');
const { readText, readNumber, readChoice, paginate } = require('../lib/query');

const LOW_STOCK = 10;
const SORTERS = {
  featured: null,
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
  rating: (a, b) => (b.rating || 0) - (a.rating || 0),
};
const STOCK_FILTERS = ['in', 'low', 'out'];

const stockStatus = (p) => (p.stock <= 0 ? 'out' : p.stock <= LOW_STOCK ? 'low' : 'in');

/** Shoppers see whether an item is available, never how many are left. */
const toPublic = ({ stock, sku, ...product }) => ({ ...product, inStock: stock > 0 });
const toAdmin = (p) => ({ ...p, inStock: p.stock > 0, stockStatus: stockStatus(p) });

function createCatalog(store) {
  const { data } = store;
  let index;

  /** Rebuilds the id lookup after any product change. */
  function reindex() {
    index = new Map(data.products.map((p) => [p.id, p]));
  }
  reindex();

  function filter(query, { admin }) {
    const q = readText(query, 'q');
    const category = readText(query, 'category');
    const brand = readText(query, 'brand');
    const collection = readText(query, 'collection');
    const sort = readText(query, 'sort') || 'featured';
    const minPrice = readNumber(query, 'minPrice', 0);
    const maxPrice = readNumber(query, 'maxPrice', Infinity);
    const stock = admin ? readChoice(query, 'stock', STOCK_FILTERS) : '';

    if (!Object.hasOwn(SORTERS, sort)) throw badRequest(`sort must be one of: ${Object.keys(SORTERS).join(', ')}`);
    if (collection && !['featured', 'bestsellers'].includes(collection)) {
      throw badRequest('collection must be featured or bestSellers');
    }

    // A category can be given as its id ("home") or its name ("Home & Living").
    const categoryName = data.categories.find((c) => c.id === category)?.name.toLowerCase() || category;

    const matches = data.products.filter((p) =>
      (!q || `${p.name} ${p.brand || ''} ${p.category} ${admin ? p.sku : ''}`.toLowerCase().includes(q))
      && (!categoryName || p.category.toLowerCase() === categoryName)
      && (!brand || p.brand?.toLowerCase() === brand)
      && (collection !== 'featured' || p.isFeatured)
      && (collection !== 'bestsellers' || p.isBestSeller)
      && (!stock || stockStatus(p) === stock)
      && p.price >= minPrice
      && p.price <= maxPrice);

    if (SORTERS[sort]) matches.sort(SORTERS[sort]);
    else if (admin) matches.reverse(); // Admins see the newest product first.
    return matches;
  }

  function search(query, { admin = false } = {}) {
    const page = paginate(filter(query, { admin }), query);
    return { ...page, data: page.data.map(admin ? toAdmin : toPublic) };
  }

  function getProduct(id) {
    const product = index.get(id);
    if (!product) throw notFound('Product not found');
    return product;
  }

  const findProduct = (id) => index.get(id);

  /** Anything that can be put in a cart: a product or a flash deal. */
  function findSellable(id) {
    const product = index.get(id);
    if (product) return product;
    const deal = data.deals.find((d) => d.id === id);
    return deal && { ...deal, price: deal.discountPrice };
  }

  const categories = () => data.categories.map((c) => ({
    ...c,
    productCount: data.products.filter((p) => p.category === c.name).length,
  }));

  return { search, getProduct, findProduct, findSellable, categories, reindex, toPublic, toAdmin };
}

module.exports = { createCatalog, LOW_STOCK };
