const crypto = require('node:crypto');
const { hashPassword, verifyPassword } = require('../lib/security');
const { unauthorized } = require('../lib/errors');

/** Checks an email and password. Every failure gives the same answer and takes the same time. */
function createAccounts({ store, lockout }) {
  // Compared against when the email is unknown, so both cases take the same time.
  const dummyHash = hashPassword(crypto.randomUUID());

  async function authenticate({ email, password, ip, role }) {
    lockout.attempt(email, ip);
    const user = store.data.users.find((u) => u.email === email);
    const matches = await verifyPassword(password, user?.passwordHash || (await dummyHash));
    // A customer using the admin sign-in gets the same answer as a wrong password.
    if (!user || !matches || (role && user.role !== role)) throw unauthorized('Wrong email or password');
    lockout.succeed(email, ip);
    return user;
  }

  return { authenticate };
}

module.exports = { createAccounts };
