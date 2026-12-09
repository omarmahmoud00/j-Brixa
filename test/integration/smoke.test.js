const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');

const { startServer } = require('../helpers/server');

let base;
let close;

before(async () => {
  ({ base, close } = await startServer());
});

after(() => close());

const pages = [
  '/', '/sign-in', '/sign-up/organization', '/home', '/board', '/backlog', '/issues',
  '/roadmap', '/members', '/account/notifications', '/settings/security',
  '/settings/developer', '/agents', '/settings/agents', '/settings/sso',
];

for (const path of pages) {
  test(`GET ${path} renders`, async () => {
    const res = await fetch(base + path);
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type'), /text\/html/);
  });
}

test('unknown route returns the 404 page', async () => {
  const res = await fetch(`${base}/does-not-exist`);
  assert.equal(res.status, 404);
});

test('subdomain check: available name', async () => {
  const body = await (await fetch(`${base}/api/subdomains/check?name=newteam`)).json();
  assert.equal(body.available, true);
});

test('subdomain check: reserved and taken names are rejected', async () => {
  for (const name of ['admin', 'globex']) {
    const body = await (await fetch(`${base}/api/subdomains/check?name=${name}`)).json();
    assert.equal(body.available, false, name);
  }
});
