const fs = require('node:fs');
const path = require('node:path');
const seed = require('../../data/seed.json');

const emptyDb = () => ({
  ...structuredClone(seed),
  users: [],
  orders: [],
  subscribers: [],
  messages: [],
});

/**
 * Small JSON-file database: reads come from memory, writes are saved atomically.
 * Suitable for one server process. Swap this module for a real database later.
 */
function createStore(file) {
  const exists = fs.existsSync(file);
  const data = exists ? JSON.parse(fs.readFileSync(file, 'utf8')) : emptyDb();

  function save() {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const tmp = `${file}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(data));
    fs.renameSync(tmp, file);
  }

  if (!exists) save();
  return { data, save };
}

module.exports = { createStore };
