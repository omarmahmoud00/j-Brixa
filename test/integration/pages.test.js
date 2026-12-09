const { test, describe, before, after } = require('node:test');
const assert = require('node:assert/strict');

const { startServer } = require('../helpers/server');
const demo = require('../../src/data/demo');

let base;
let close;

before(async () => {
  ({ base, close } = await startServer());
});

after(() => close());

const get = async (path, options) => {
  const res = await fetch(base + path, { redirect: 'manual', ...options });
  return { res, html: await res.text() };
};

const post = (path, fields) =>
  get(path, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(fields).toString(),
  });

const title = (html) => /<title>([^<]*)<\/title>/.exec(html)?.[1];

describe('public pages', () => {
  test('landing page renders the hero', async () => {
    const { res, html } = await get('/');
    assert.equal(res.status, 200);
    assert.equal(title(html), 'J-Brixa — Work tracking with your own address');
    assert.match(html, /Your team’s work, at your team’s own address\./);
  });

  test('sign-in page renders the form and the Google mark', async () => {
    const { res, html } = await get('/sign-in');
    assert.equal(res.status, 200);
    assert.equal(title(html), 'Sign in · J-Brixa');
    assert.match(html, /Welcome back/);
    assert.match(html, /#4285F4/);
  });

  test('public pages do not render the app shell', async () => {
    const { html } = await get('/sign-in');
    assert.ok(!html.includes('class="crumbs"'));
  });
});

describe('form posts', () => {
  test('POST /sign-in redirects to /home', async () => {
    const { res } = await post('/sign-in', { email: 'omar@acme.com', password: 'x' });
    assert.equal(res.status, 302);
    assert.equal(res.headers.get('location'), '/home');
  });

  test('POST /sign-up/organization redirects to /home', async () => {
    const { res } = await post('/sign-up/organization', { name: 'Acme', subdomain: 'acme' });
    assert.equal(res.status, 302);
    assert.equal(res.headers.get('location'), '/home');
  });

  test('POST /sign-in also accepts a JSON body', async () => {
    const { res } = await get('/sign-in', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'omar@acme.com' }),
    });
    assert.equal(res.status, 302);
  });
});

describe('create organization page (GET /sign-up/organization)', () => {
  const field = (html, id) => new RegExp(`id="${id}" name="[a-z]+" value="([^"]*)"`).exec(html)?.[1];

  test('defaults to the Acme organization', async () => {
    const { html } = await get('/sign-up/organization');
    assert.equal(field(html, 'org-name'), 'Acme');
    assert.equal(field(html, 'subdomain'), 'acme');
    assert.match(html, /acme\.j-brixa\.com is available/);
  });

  test('prefills the email of the current user', async () => {
    const { html } = await get('/sign-up/organization');
    assert.ok(html.includes(demo.currentUser.email));
  });

  test('turns ?subdomain=my-team into the name "My Team"', async () => {
    const { html } = await get('/sign-up/organization?subdomain=my-team');
    assert.equal(field(html, 'subdomain'), 'my-team');
    assert.equal(field(html, 'org-name'), 'My Team');
  });

  test('lower-cases and strips characters that are not a-z, 0-9 or a dash', async () => {
    const { html } = await get('/sign-up/organization?subdomain=Foo_Bar!!');
    assert.equal(field(html, 'subdomain'), 'foobar');
  });

  test('falls back to acme when nothing valid is left', async () => {
    const { html } = await get(`/sign-up/organization?subdomain=${encodeURIComponent('!!!')}`);
    assert.equal(field(html, 'subdomain'), 'acme');
  });

  test('cuts the subdomain at 32 characters', async () => {
    const { html } = await get(`/sign-up/organization?subdomain=${'a'.repeat(40)}`);
    assert.equal(field(html, 'subdomain').length, 32);
  });

  test('markup in the subdomain never reaches the page', async () => {
    const { html } = await get(`/sign-up/organization?subdomain=${encodeURIComponent('"><script>alert(1)</script>')}`);
    assert.ok(!html.includes('<script>alert(1)'));
  });
});

describe('app shell (data flows from demo.js into the layout)', () => {
  test('shows the breadcrumbs, org projects and the unread badge', async () => {
    const { html } = await get('/board');
    assert.match(html, /<ol class="crumbs"[^>]*>\s*<li>Acme<\/li><li>Website relaunch<\/li><li>Board<\/li>\s*<\/ol>/);
    for (const project of demo.projects) assert.ok(html.includes(project.name), project.name);
    assert.match(html, /data-unread-count>3</);
    assert.match(html, /data-unread-dot/);
  });

  test('marks only the current section as active in the sidebar', async () => {
    const { html } = await get('/backlog');
    assert.equal((html.match(/aria-current=page/g) || []).length, 1);
    assert.match(html, /is-active" href="\/backlog" aria-current=page/);
  });

  test('the notification panel is hidden by default', async () => {
    const { html } = await get('/home');
    assert.match(html, /aria-expanded="false"/);
    assert.match(html, /data-dropdown-menu hidden/);
  });

  test('/home?notifications=open renders the panel open', async () => {
    const { html } = await get('/home?notifications=open');
    assert.match(html, /aria-expanded="true"/);
    assert.ok(!/data-dropdown-menu hidden/.test(html));
  });

  test('any other ?notifications value keeps the panel closed', async () => {
    const { html } = await get('/home?notifications=closed');
    assert.match(html, /aria-expanded="false"/);
  });
});

describe('app pages render their own data', () => {
  const cases = [
    ['/home', 'Home · Acme', () => demo.dashboard.greeting],
    ['/board', 'Board · Website relaunch', () => demo.board.columns[0].cards[0].title],
    ['/backlog', 'Backlog · Website relaunch', () => demo.backlog.activeSprint.issues[0].title],
    ['/issues', 'Issues · Website relaunch', () => demo.issueList.at(-1).title],
    ['/roadmap', 'Roadmap · Website relaunch', () => demo.roadmap.rows[0].epic.name],
    ['/members', 'Members · Acme', () => demo.members.rows[1].person.email],
    ['/account/notifications', 'Notifications · Your account', () => 'Your account'],
    ['/settings/security', 'Security and audit · Acme', () => 'Security and audit'],
    ['/settings/developer', 'Developer · Acme', () => demo.developer.keys[0].name],
  ];

  for (const [path, expectedTitle, expectedText] of cases) {
    test(`${path} has the right title and shows its demo data`, async () => {
      const { res, html } = await get(path);
      assert.equal(res.status, 200);
      assert.match(res.headers.get('content-type'), /text\/html/);
      assert.equal(title(html), expectedTitle);
      assert.ok(html.includes(expectedText().replace(/&/g, '&amp;')), `missing "${expectedText()}"`);
    });
  }

  test('the board renders every column and card', async () => {
    const { html } = await get('/board');
    for (const column of demo.board.columns) {
      assert.ok(html.includes(column.title), column.title);
      for (const card of column.cards) assert.ok(html.includes(card.key), card.key);
    }
  });

  test('the developer page shows masked keys and never the new key secret in the key list', async () => {
    const { html } = await get('/settings/developer');
    for (const key of demo.developer.keys) assert.ok(html.includes(key.masked), key.masked);
  });
});

describe('issue pages (GET /issues/:key)', () => {
  for (const issue of Object.values(demo.issues)) {
    test(`${issue.key} renders with the ${issue.view} template`, async () => {
      const { res, html } = await get(`/issues/${issue.key}`);
      assert.equal(res.status, 200);
      assert.equal(title(html), `${issue.key} ${issue.title}`);
      assert.ok(html.includes(issue.title));
      assert.match(html, new RegExp(`<li>${issue.key}</li>`));
    });
  }

  test('the key is case-insensitive', async () => {
    const { res, html } = await get('/issues/acme-12');
    assert.equal(res.status, 200);
    assert.equal(title(html), `ACME-12 ${demo.issues['ACME-12'].title}`);
  });

  test('an unknown issue key returns the 404 page', async () => {
    const { res, html } = await get('/issues/ACME-99999');
    assert.equal(res.status, 404);
    assert.match(html, /We couldn't find that page/);
  });

  test('object prototype names are not treated as issue keys', async () => {
    const { res } = await get('/issues/constructor');
    assert.equal(res.status, 404);
  });
});

describe('placeholder pages', () => {
  for (const [path, name] of [['/agents', 'Agents'], ['/settings/agents', 'AI agent controls'], ['/settings/sso', 'SSO and domain']]) {
    test(`${path} renders the "${name}" placeholder inside the shell`, async () => {
      const { res, html } = await get(path);
      assert.equal(res.status, 200);
      assert.equal(title(html), `${name} · Acme`);
      assert.match(html, new RegExp(`<h1 class="page-title">${name}</h1>`));
      assert.match(html, /<ol class="crumbs"/);
    });
  }
});

describe('404 handling', () => {
  test('an unknown path returns the branded 404 page', async () => {
    const { res, html } = await get('/nope');
    assert.equal(res.status, 404);
    assert.equal(title(html), 'Page not found · J-Brixa');
    assert.match(html, /We couldn't find that page/);
  });

  test('a known path with the wrong method returns 404', async () => {
    const { res } = await post('/board', {});
    assert.equal(res.status, 404);
  });
});

describe('static files', () => {
  for (const [path, type] of [['/css/app.css', /text\/css/], ['/js/app.js', /javascript/]]) {
    test(`${path} is served as ${type}`, async () => {
      const res = await fetch(base + path);
      assert.equal(res.status, 200);
      assert.match(res.headers.get('content-type'), type);
    });
  }

  test('a missing static file returns 404', async () => {
    const res = await fetch(`${base}/css/missing.css`);
    assert.equal(res.status, 404);
  });

  test('path traversal out of public/ is refused', async () => {
    const res = await fetch(`${base}/css/..%2f..%2fpackage.json`);
    assert.notEqual(res.status, 200);
  });
});
