const path = require('path');
const express = require('express');

const pages = require('./routes/pages');
const api = require('./routes/api');
const { icon } = require('./lib/icons');
const ui = require('./lib/ui');

const ROOT = path.join(__dirname, '..');

/**
 * Mount the J-Brixa UI on an existing Express app.
 *
 *   const mountJBrixaUI = require('./j-brixa/src/mount');
 *   mountJBrixaUI(app);
 *
 * It adds the EJS view folder (keeping any you already have), static files,
 * the template helpers, the page routes and the small /api routes.
 */
function mountJBrixaUI(app, options = {}) {
  const viewsDir = path.join(ROOT, 'views');
  const existing = app.get('views');
  const list = Array.isArray(existing) ? existing : existing ? [existing] : [];
  if (!list.includes(viewsDir)) app.set('views', [...list, viewsDir]);
  app.set('view engine', app.get('view engine') || 'ejs');

  app.locals.icon = icon;
  app.locals.ui = ui;

  app.use(express.static(path.join(ROOT, 'public'), options.static));
  app.use(express.urlencoded({ extended: false }));
  app.use(express.json());

  app.use('/api', api);
  app.use('/', pages);
  return app;
}

module.exports = mountJBrixaUI;
