const crypto = require('node:crypto');
const { badRequest, notFound, conflict } = require('../lib/errors');
const { rules, optional, validate } = require('../lib/validate');
const { safeEqual, sha256 } = require('../lib/security');
const { readText, readChoice, paginate } = require('../lib/query');

// These match the rules the storefront checkout shows to shoppers.
const PRICING = { freeShippingOverCents: 5000, shippingCents: 999, taxRate: 0.08 };
const PROMO_CODES = { ENJOY20: 0.2, WELCOME: 0.1 };
const PAYMENT_METHODS = ['qr', 'visa', 'mastercard', 'paypal', 'applepay', 'cod'];
const STATUSES = ['Processing', 'In Transit', 'Delivered', 'Cancelled'];
const PAYMENT_STATUSES = ['pending', 'paid', 'refunded'];
const NEXT_STATUS = {
  Processing: ['In Transit', 'Cancelled'],
  'In Transit': ['Delivered', 'Cancelled'],
  Delivered: [],
  Cancelled: [],
};

const toMoney = (cents) => cents / 100;

/** What a shopper sees. Never includes the access token hash or internal ids. */
const publicOrder = ({ accessTokenHash, userId, ...order }) => order;
/** What an admin sees. */
const adminOrder = ({ accessTokenHash, ...order }) => order;

function createOrders(store, catalog) {
  const { data } = store;

  function readItems(items) {
    if (!Array.isArray(items) || items.length === 0 || items.length > 50) {
      throw badRequest('items must be a list of 1-50 products');
    }
    const quantities = new Map();
    for (const item of items) {
      const { id, quantity } = validate(
        { id: rules.string({ max: 60 }), quantity: rules.number({ min: 1, max: 99, integer: true }) },
        item,
      );
      quantities.set(id, (quantities.get(id) || 0) + quantity);
    }
    return quantities;
  }

  /** Prices come from the server catalogue only. Client prices are ignored. */
  function quote(body) {
    const quantities = readItems(body?.items);
    const lines = [...quantities].map(([id, quantity]) => {
      const product = catalog.findSellable(id);
      if (!product) throw badRequest(`Unknown product: ${id}`);
      if (quantity > 99) throw badRequest(`Maximum quantity is 99 for ${product.name}`);
      // Flash deals carry no stock count; products do.
      if (product.stock !== undefined && product.stock < quantity) {
        throw conflict(product.stock === 0 ? `${product.name} is out of stock` : `Only ${product.stock} left of ${product.name}`);
      }
      return { id, name: product.name, image: product.image, price: product.price, quantity };
    });

    const promoCode = typeof body.promoCode === 'string' ? body.promoCode.trim().toUpperCase() : '';
    if (promoCode && !Object.hasOwn(PROMO_CODES, promoCode)) throw badRequest('Invalid promo code');

    // Work in whole cents to avoid floating-point rounding errors.
    const subtotal = lines.reduce((sum, l) => sum + Math.round(l.price * 100) * l.quantity, 0);
    const discount = Math.round(subtotal * (PROMO_CODES[promoCode] || 0));
    const shipping = subtotal > PRICING.freeShippingOverCents ? 0 : PRICING.shippingCents;
    const tax = Math.round((subtotal - discount) * PRICING.taxRate);

    return {
      items: lines,
      promoCode: promoCode || null,
      currency: 'USD',
      subtotal: toMoney(subtotal),
      discount: toMoney(discount),
      shipping: toMoney(shipping),
      tax: toMoney(tax),
      total: toMoney(subtotal - discount + shipping + tax),
    };
  }

  const adjustStock = (items, direction) => {
    for (const line of items) {
      const product = catalog.findProduct(line.id);
      if (product) product.stock += direction * line.quantity;
    }
  };

  /** Returns the saved order plus the one-time token that lets a guest look it up later. */
  function create(body, user) {
    const customer = validate({
      email: rules.email(),
      shippingAddress: rules.string({ min: 5, max: 300 }),
      paymentMethod: rules.oneOf(PAYMENT_METHODS),
      name: optional(rules.string({ max: 100 })),
    }, body);

    const accessToken = crypto.randomBytes(24).toString('base64url');
    const order = {
      id: `ORD-${new Date().getFullYear()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
      accessTokenHash: sha256(accessToken),
      userId: user?.id || null,
      createdAt: new Date().toISOString(),
      status: 'Processing',
      // No payment gateway is connected yet, so nothing is marked as paid here.
      paymentStatus: 'pending',
      ...customer,
      ...quote(body),
    };
    // Stock was checked in quote() in this same tick, so it cannot go negative.
    adjustStock(order.items, -1);
    data.orders.push(order);
    store.save();
    return { order, accessToken };
  }

  function find(id) {
    const order = data.orders.find((o) => o.id === id);
    if (!order) throw notFound('Order not found');
    return order;
  }

  /** Visible to its owner, an admin, or whoever holds the order's access token. */
  function findFor(id, { user, token }) {
    const order = data.orders.find((o) => o.id === id);
    const allowed = order && (
      user?.role === 'admin'
      || (user && order.userId === user.id)
      || (token && safeEqual(sha256(token), order.accessTokenHash))
    );
    // Same answer for "missing" and "not yours", so ids cannot be probed.
    if (!allowed) throw notFound('Order not found');
    return order;
  }

  /** Admin list: newest first, with optional status and text filters. */
  function list(query) {
    const status = readChoice(query, 'status', STATUSES);
    const q = readText(query, 'q');
    const matches = data.orders
      .filter((o) => (!status || o.status === status)
        && (!q || `${o.id} ${o.email} ${o.name || ''}`.toLowerCase().includes(q)))
      .reverse();
    const page = paginate(matches, query);
    return { ...page, data: page.data.map(adminOrder) };
  }

  function updateStatus(id, body) {
    const { status, paymentStatus } = validate(
      { status: optional(rules.oneOf(STATUSES)), paymentStatus: optional(rules.oneOf(PAYMENT_STATUSES)) },
      body,
    );
    if (!status && !paymentStatus) throw badRequest('Send status or paymentStatus');
    const order = find(id);
    const before = { status: order.status, paymentStatus: order.paymentStatus };

    if (status && status !== order.status) {
      if (!NEXT_STATUS[order.status].includes(status)) {
        throw conflict(`Cannot change status from ${order.status} to ${status}`);
      }
      // A cancelled order puts its items back on the shelf.
      if (status === 'Cancelled') adjustStock(order.items, +1);
      order.status = status;
    }
    if (paymentStatus) order.paymentStatus = paymentStatus;
    store.save();
    return { order, before };
  }

  return { quote, create, findFor, list, find, updateStatus };
}

module.exports = { createOrders, publicOrder, adminOrder, STATUSES };
