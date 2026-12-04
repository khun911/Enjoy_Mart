const { badRequest } = require('./errors');

/** Reads an optional lowercase text query parameter. */
function readText(query, name, { max = 100 } = {}) {
  const value = query[name];
  if (value === undefined) return '';
  if (typeof value !== 'string' || value.length > max) throw badRequest(`Invalid ${name}`);
  return value.trim().toLowerCase();
}

function readNumber(query, name, fallback, { min = 0, max = Number.MAX_SAFE_INTEGER } = {}) {
  if (query[name] === undefined) return fallback;
  const value = typeof query[name] === 'string' && query[name] !== '' ? Number(query[name]) : NaN;
  if (!Number.isFinite(value) || value < min || value > max) throw badRequest(`Invalid ${name}`);
  return value;
}

/** Reads a query parameter that must match one of `allowed` (case-insensitive). Returns the allowed spelling. */
function readChoice(query, name, allowed) {
  const value = readText(query, name);
  if (!value) return '';
  const match = allowed.find((option) => option.toLowerCase() === value);
  if (!match) throw badRequest(`${name} must be one of: ${allowed.join(', ')}`);
  return match;
}

function paginate(items, query, { defaultLimit = 20, maxLimit = 100 } = {}) {
  const page = Math.floor(readNumber(query, 'page', 1, { min: 1, max: 100_000 }));
  const limit = Math.floor(readNumber(query, 'limit', defaultLimit, { min: 1, max: maxLimit }));
  const total = items.length;
  return {
    data: items.slice((page - 1) * limit, page * limit),
    meta: { page, limit, total, pages: Math.ceil(total / limit) },
  };
}

module.exports = { readText, readNumber, readChoice, paginate };
