// Copies an existing JSON-file database into an EMPTY PostgreSQL database.
// Usage: DATABASE_URL=postgres://... node scripts/import-json.js [path/to/db.json]
const fs = require('node:fs');
const path = require('node:path');
const { loadConfig } = require('../../backend/src/config');
const { migrate, emptyDb } = require('../../backend/src/lib/store');
const { createPostgresStore } = require('../../backend/src/lib/postgres');

async function main() {
  const config = loadConfig();
  if (!config.database.url) throw new Error('Set DATABASE_URL first');
  const file = path.resolve(process.argv[2] || config.dbFile);
  if (!fs.existsSync(file)) throw new Error(`File not found: ${file}`);

  const initial = migrate({ ...emptyDb(), ...JSON.parse(fs.readFileSync(file, 'utf8')) });
  const store = await createPostgresStore({ ...config.database, initial });
  const counts = Object.entries(store.data).map(([name, rows]) => `${name}: ${rows.length}`).join(', ');
  await store.close();
  console.log(`Done. The database now holds -> ${counts}`);
  console.log('If it already had data, that data was kept and the file was not imported.');
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
