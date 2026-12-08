const express = require('express');

const router = express.Router();

// Names nobody can claim, and a few that are already taken (replace with a DB lookup).
const RESERVED = new Set(['admin', 'www', 'api', 'app', 'mail', 'help', 'support', 'status', 'docs', 'blog', 'login', 'auth']);
const TAKEN = new Set(['globex', 'initech', 'acme-hq']);
const VALID = /^[a-z0-9](?:[a-z0-9-]{0,30}[a-z0-9])?$/;

/** GET /api/subdomains/check?name=acme → { name, available, reason } */
router.get('/subdomains/check', (req, res) => {
  const name = String(req.query.name || '').trim().toLowerCase();
  if (!name) return res.json({ name, available: false, reason: 'Enter a subdomain.' });
  if (!VALID.test(name)) {
    return res.json({ name, available: false, reason: 'Use lowercase letters, numbers and dashes (2–32 characters).' });
  }
  if (RESERVED.has(name)) return res.json({ name, available: false, reason: `${name} is reserved.` });
  if (TAKEN.has(name)) return res.json({ name, available: false, reason: `${name}.j-brixa.com is taken.` });
  return res.json({ name, available: true, reason: `${name}.j-brixa.com is available` });
});

module.exports = router;
