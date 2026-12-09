const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');

const app = require('../server');

let server;
let base;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => new Promise((resolve) => server.close(resolve)));

const pages = [
  '/', '/sign-in', '/sign-up/organization', '/home', '/board', '/backlog', '/issues',
  '/roadmap', '/members', '/account/notifications', '/settings/security',
  '/settings/developer', '/agents', '/settings/agents', '/settings/sso',
  '/issues/ACME-12', '/issues/ACME-18', '/issues/ACME-123', '/issues/ACME-140',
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

test('?notifications=open opens the panel on /home only', async () => {
  const open = /aria-expanded="true"/;
  assert.match(await (await fetch(`${base}/home?notifications=open`)).text(), open);
  assert.doesNotMatch(await (await fetch(`${base}/board?notifications=open`)).text(), open);
});
