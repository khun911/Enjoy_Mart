/** Reads the Cookie header into a plain object. Setting cookies uses res.cookie(). */
function parseCookies(header = '') {
  const cookies = Object.create(null);
  for (const part of header.split(';')) {
    const index = part.indexOf('=');
    if (index < 1) continue;
    const name = part.slice(0, index).trim();
    if (name in cookies) continue;
    try {
      cookies[name] = decodeURIComponent(part.slice(index + 1).trim());
    } catch {
      // Ignore cookies with broken encoding.
    }
  }
  return cookies;
}

module.exports = { parseCookies };
