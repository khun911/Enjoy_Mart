const { loadConfig } = require('./config');
const { createApp } = require('./app');
const { createUser } = require('./services/users');

async function ensureAdmin(store, { email, password }) {
  if (!email || !password) return;
  if (password.length < 10) throw new Error('ADMIN_PASSWORD must be at least 10 characters');
  const address = email.trim().toLowerCase();
  const existing = store.data.users.find((u) => u.email === address);
  if (existing) {
    // Never promote an account someone else may have registered.
    if (existing.role !== 'admin') console.warn(`${address} is a customer account; no admin created`);
    return;
  }
  await createUser(store, { name: 'Admin', email: address, password, role: 'admin' });
  console.log(`Admin account created: ${address}`);
}

async function main() {
  const config = loadConfig();
  const { app, store } = await createApp(config);
  await ensureAdmin(store, config.admin);

  const server = app.listen(config.port, (error) => {
    if (error) throw error;
    console.log(`Server running on http://localhost:${config.port} (${store.kind === 'postgres' ? 'PostgreSQL' : 'JSON file'} storage)`);
  });
  server.requestTimeout = 30_000;

  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => {
      // Finish saving before the process stops.
      server.close(() => store.close().catch((e) => console.error(e.message)).finally(() => process.exit(0)));
    });
  }
}

// A stray error should stop the process loudly, so the process manager can restart it.
process.on('unhandledRejection', (error) => {
  console.error(error);
  process.exit(1);
});

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
