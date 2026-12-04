const { LOW_STOCK } = require('./catalog');
const { adminOrder } = require('./orders');

const DAYS = 14;

/** Numbers for the admin overview page. Money is added up in whole cents. */
function buildOverview(data, { timezone, now = new Date() }) {
  const dayKey = new Intl.DateTimeFormat('en-CA', { timeZone: timezone });
  const cents = (order) => Math.round(order.total * 100);

  const live = data.orders.filter((o) => o.status !== 'Cancelled');
  const paid = data.orders.filter((o) => o.paymentStatus === 'paid');
  const sum = (orders) => orders.reduce((total, o) => total + cents(o), 0) / 100;

  const days = Array.from({ length: DAYS }, (_, i) => dayKey.format(new Date(now.getTime() - (DAYS - 1 - i) * 86_400_000)));
  const salesByDay = new Map(days.map((day) => [day, { date: day, sales: 0, orders: 0 }]));
  for (const order of live) {
    const bucket = salesByDay.get(dayKey.format(new Date(order.createdAt)));
    if (bucket) {
      bucket.sales += cents(order) / 100;
      bucket.orders += 1;
    }
  }

  const ordersByStatus = { Processing: 0, 'In Transit': 0, Delivered: 0, Cancelled: 0 };
  for (const order of data.orders) ordersByStatus[order.status] += 1;

  const sold = new Map();
  for (const order of live) {
    for (const line of order.items) {
      const row = sold.get(line.id) || { id: line.id, name: line.name, image: line.image, units: 0, sales: 0 };
      row.units += line.quantity;
      row.sales += Math.round(line.price * 100) * line.quantity;
      sold.set(line.id, row);
    }
  }
  const topProducts = [...sold.values()]
    .sort((a, b) => b.sales - a.sales)
    .slice(0, 5)
    .map((row) => ({ ...row, sales: row.sales / 100 }));

  const lowStock = data.products
    .filter((p) => p.stock <= LOW_STOCK)
    .sort((a, b) => a.stock - b.stock)
    .slice(0, 8)
    .map(({ id, name, sku, stock, image }) => ({ id, name, sku, stock, image }));

  return {
    kpis: {
      paidRevenue: sum(paid),
      unpaidOrdersValue: sum(live.filter((o) => o.paymentStatus === 'pending')),
      orders: data.orders.length,
      openOrders: live.filter((o) => o.status !== 'Delivered').length,
      averageOrderValue: live.length ? sum(live) / live.length : 0,
      products: data.products.length,
      lowStock: data.products.filter((p) => p.stock > 0 && p.stock <= LOW_STOCK).length,
      outOfStock: data.products.filter((p) => p.stock <= 0).length,
      customers: new Set(data.orders.map((o) => o.email)).size,
      subscribers: data.subscribers.length,
    },
    inbox: {
      newMessages: data.messages.filter((m) => m.status === 'new').length,
      pendingReviews: data.reviews.filter((r) => r.status === 'Pending').length,
    },
    salesByDay: [...salesByDay.values()],
    ordersByStatus,
    topProducts,
    lowStock,
    recentOrders: data.orders.slice(-6).reverse().map(adminOrder),
  };
}

/** Everyone who has ordered or registered, with what they have bought. */
function buildCustomers(data) {
  const people = new Map();
  const get = (email) => {
    if (!people.has(email)) {
      people.set(email, { email, name: null, registered: false, joinedAt: null, orders: 0, totalSpent: 0, lastOrderAt: null });
    }
    return people.get(email);
  };

  for (const user of data.users.filter((u) => u.role === 'customer')) {
    Object.assign(get(user.email), { name: user.name, registered: true, joinedAt: user.createdAt ?? null });
  }
  for (const order of data.orders.filter((o) => o.status !== 'Cancelled')) {
    const person = get(order.email);
    person.name ??= order.name ?? null;
    person.orders += 1;
    person.totalSpent += Math.round(order.total * 100);
    if (!person.lastOrderAt || order.createdAt > person.lastOrderAt) person.lastOrderAt = order.createdAt;
  }
  return [...people.values()]
    .map((p) => ({ ...p, totalSpent: p.totalSpent / 100 }))
    .sort((a, b) => b.totalSpent - a.totalSpent || a.email.localeCompare(b.email));
}

module.exports = { buildOverview, buildCustomers };
