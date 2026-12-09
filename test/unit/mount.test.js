const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const express = require('express');

const mountJBrixaUI = require('../../src/mount');
const ui = require('../../src/lib/ui');
const { icon } = require('../../src/lib/icons');

const VIEWS = path.join(__dirname, '..', '..', 'views');

/** A bare Express app with no `views` setting, so mount's own logic is what we see. */
function bareApp() {
  const app = express();
  app.set('views', undefined);
  return app;
}

describe('mountJBrixaUI', () => {
  test('returns the same app so calls can be chained', () => {
    const app = bareApp();
    assert.equal(mountJBrixaUI(app), app);
  });

  test('registers the J-Brixa views folder when the app has none', () => {
    const app = bareApp();
    mountJBrixaUI(app);
    assert.deepEqual(app.get('views'), [VIEWS]);
  });

  test('keeps an existing single views folder and adds its own after it', () => {
    const app = bareApp();
    app.set('views', '/my/views');
    mountJBrixaUI(app);
    assert.deepEqual(app.get('views'), ['/my/views', VIEWS]);
  });

  test('keeps an existing list of views folders', () => {
    const app = bareApp();
    app.set('views', ['/a', '/b']);
    mountJBrixaUI(app);
    assert.deepEqual(app.get('views'), ['/a', '/b', VIEWS]);
  });

  test('mounting twice does not add the views folder twice', () => {
    const app = bareApp();
    mountJBrixaUI(app);
    mountJBrixaUI(app);
    assert.deepEqual(app.get('views'), [VIEWS]);
  });

  test('defaults the view engine to ejs', () => {
    const app = bareApp();
    mountJBrixaUI(app);
    assert.equal(app.get('view engine'), 'ejs');
  });

  test('leaves a view engine the host app already chose', () => {
    const app = bareApp();
    app.set('view engine', 'pug');
    mountJBrixaUI(app);
    assert.equal(app.get('view engine'), 'pug');
  });

  test('exposes the icon and ui helpers to every template', () => {
    const app = bareApp();
    mountJBrixaUI(app);
    assert.equal(app.locals.icon, icon);
    assert.equal(app.locals.ui, ui);
  });

  test('keeps the host app locals it already had', () => {
    const app = bareApp();
    app.locals.siteName = 'Mine';
    mountJBrixaUI(app);
    assert.equal(app.locals.siteName, 'Mine');
  });
});
