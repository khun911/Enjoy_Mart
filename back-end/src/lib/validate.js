const { badRequest } = require('./errors');

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Each rule takes (value, field) and returns the clean value or throws. */
const rules = {
  string: ({ min = 1, max = 200 } = {}) => (value, field) => {
    const text = typeof value === 'string' ? value.trim() : null;
    if (text === null || text.length < min || text.length > max) {
      throw badRequest(`${field} must be text of ${min}-${max} characters`);
    }
    return text;
  },
  email: () => (value, field) => {
    const text = typeof value === 'string' ? value.trim().toLowerCase() : '';
    if (text.length > 254 || !EMAIL.test(text)) throw badRequest(`${field} must be a valid email`);
    return text;
  },
  number: ({ min = 0, max = 1_000_000, integer = false } = {}) => (value, field) => {
    const ok = typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
    if (!ok || (integer && !Number.isInteger(value))) {
      throw badRequest(`${field} must be ${integer ? 'a whole number' : 'a number'} from ${min} to ${max}`);
    }
    return value;
  },
  boolean: () => (value, field) => {
    if (typeof value !== 'boolean') throw badRequest(`${field} must be true or false`);
    return value;
  },
  oneOf: (options) => (value, field) => {
    if (!options.includes(value)) throw badRequest(`${field} must be one of: ${options.join(', ')}`);
    return value;
  },
  imageUrl: () => (value, field) => {
    const text = rules.string({ max: 500 })(value, field);
    if (!text.startsWith('https://')) throw badRequest(`${field} must be an https URL`);
    return text;
  },
};

/** Wraps a rule so the field may be left out. */
const optional = (rule) => Object.assign((v, f) => rule(v, f), { isOptional: true });

/** Returns only the fields named in the schema, so unknown input is dropped. */
function validate(schema, input, { partial = false } = {}) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw badRequest('A JSON object body is required');
  }
  const output = {};
  for (const [field, rule] of Object.entries(schema)) {
    const value = input[field];
    if (value === undefined || value === '') {
      if (partial || rule.isOptional) continue;
      throw badRequest(`${field} is required`);
    }
    output[field] = rule(value, field);
  }
  return output;
}

module.exports = { rules, optional, validate };
