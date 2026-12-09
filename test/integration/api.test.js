const { test, describe, before, after } = require('node:test');
const assert = require('node:assert/strict');

const { startServer } = require('../helpers/server');

let base;
let close;

before(async () => {
  ({ base, close } = await startServer());
});

after(() => close());

const check = async (name) => {
  const query = name === undefined ? '' : `?name=${encodeURIComponent(name)}`;
  const res = await fetch(`${base}/api/subdomains/check${query}`);
  return { res, body: await res.json() };
};

describe('GET /api/subdomains/check', () => {
  test('responds with JSON and status 200 even when the name is rejected', async () => {
    const { res } = await check('admin');
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type'), /application\/json/);
  });

  test('a free name is available and the reason names the address', async () => {
    const { body } = await check('newteam');
    assert.deepEqual(body, { name: 'newteam', available: true, reason: 'newteam.j-brixa.com is available' });
  });

  test('a missing name asks for a subdomain', async () => {
    const { body } = await check();
    assert.deepEqual(body, { name: '', available: false, reason: 'Enter a subdomain.' });
  });

  test('a blank name (spaces only) asks for a subdomain', async () => {
    const { body } = await check('   ');
    assert.equal(body.available, false);
    assert.equal(body.reason, 'Enter a subdomain.');
  });

  test('the name is trimmed and lower-cased before it is checked', async () => {
    const { body } = await check('  NewTeam ');
    assert.equal(body.name, 'newteam');
    assert.equal(body.available, true);
  });

  describe('reserved names', () => {
    for (const name of ['admin', 'www', 'api', 'app', 'mail', 'help', 'support', 'status', 'docs', 'blog', 'login', 'auth']) {
      test(`${name} is reserved`, async () => {
        const { body } = await check(name);
        assert.equal(body.available, false);
        assert.equal(body.reason, `${name} is reserved.`);
      });
    }

    test('matching is case-insensitive', async () => {
      const { body } = await check('ADMIN');
      assert.equal(body.name, 'admin');
      assert.equal(body.available, false);
    });
  });

  describe('taken names', () => {
    for (const name of ['globex', 'initech', 'acme-hq']) {
      test(`${name} is taken`, async () => {
        const { body } = await check(name);
        assert.equal(body.available, false);
        assert.equal(body.reason, `${name}.j-brixa.com is taken.`);
      });
    }
  });

  describe('format and length', () => {
    const FORMAT_REASON = 'Use lowercase letters, numbers and dashes (2–32 characters).';

    test('32 characters is the longest accepted name', async () => {
      const { body } = await check('a'.repeat(32));
      assert.equal(body.available, true);
    });

    test('33 characters is rejected', async () => {
      const { body } = await check('a'.repeat(33));
      assert.deepEqual([body.available, body.reason], [false, FORMAT_REASON]);
    });

    test('2 characters is accepted', async () => {
      const { body } = await check('ab');
      assert.equal(body.available, true);
    });

    // Looks like a bug: the message says "2–32 characters" but the pattern accepts a single character.
    test('1 character is accepted today (current behavior)', async () => {
      const { body } = await check('a');
      assert.equal(body.available, true);
    });

    test('digits and inner dashes are accepted', async () => {
      const { body } = await check('team-42');
      assert.equal(body.available, true);
    });

    for (const [label, name] of [
      ['a leading dash', '-team'],
      ['a trailing dash', 'team-'],
      ['an underscore', 'my_team'],
      ['a dot', 'my.team'],
      ['a space inside', 'my team'],
      ['non-ASCII letters', 'équipe'],
      ['a slash', 'a/b'],
    ]) {
      test(`${label} is rejected`, async () => {
        const { body } = await check(name);
        assert.deepEqual([body.available, body.reason], [false, FORMAT_REASON]);
      });
    }

    test('a repeated ?name= parameter is rejected instead of crashing', async () => {
      const res = await fetch(`${base}/api/subdomains/check?name=a&name=b`);
      const body = await res.json();
      assert.equal(res.status, 200);
      assert.equal(body.available, false);
    });
  });

  test('the name echoed back is always JSON-encoded, never raw HTML', async () => {
    const res = await fetch(`${base}/api/subdomains/check?name=${encodeURIComponent('<script>')}`);
    assert.match(res.headers.get('content-type'), /application\/json/);
    assert.equal((await res.json()).name, '<script>');
  });
});

describe('/api routing', () => {
  test('POST to the check endpoint is not routed and falls through to the 404 page', async () => {
    const res = await fetch(`${base}/api/subdomains/check?name=newteam`, { method: 'POST' });
    assert.equal(res.status, 404);
    assert.match(res.headers.get('content-type'), /text\/html/);
  });

  test('an unknown API path falls through to the 404 page', async () => {
    const res = await fetch(`${base}/api/does-not-exist`);
    assert.equal(res.status, 404);
  });
});
