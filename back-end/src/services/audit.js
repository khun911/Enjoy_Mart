const crypto = require('node:crypto');

const MAX_ENTRIES = 2000;
const clip = (value, max) => (value == null ? null : String(value).slice(0, max));

/** Keeps a record of who did what in the admin area. Also saves any pending changes. */
function createAudit(store) {
  function record(req, { action, target, detail, actor = req.user }) {
    const { audit } = store.data;
    audit.push({
      id: crypto.randomUUID(),
      at: new Date().toISOString(),
      actorId: actor?.id ?? null,
      actor: clip(actor?.email, 254),
      action,
      target: clip(target, 100),
      detail: clip(detail, 300),
      ip: req.ip,
    });
    if (audit.length > MAX_ENTRIES) audit.splice(0, audit.length - MAX_ENTRIES);
    store.save();
  }

  return { record };
}

module.exports = { createAudit };
