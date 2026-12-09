const crypto = require('node:crypto');
const { hashPassword } = require('../lib/security');
const { conflict } = require('../lib/errors');

const publicUser = ({ id, name, email, role }) => ({ id, name, email, role });

async function createUser(store, { name, email, password, role = 'customer' }) {
  const passwordHash = await hashPassword(password);
  // Checked after hashing so two simultaneous requests cannot both register.
  if (store.data.users.some((u) => u.email === email)) throw conflict('Email is already registered');
  const user = { id: crypto.randomUUID(), name, email, role, passwordHash, createdAt: new Date().toISOString() };
  store.data.users.push(user);
  store.save();
  return user;
}

module.exports = { createUser, publicUser };
