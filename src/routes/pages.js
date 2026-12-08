const express = require('express');
const demo = require('../data/demo');

const router = express.Router();

/** Values every app page needs (sidebar, top bar, signed-in user). */
const shell = (extra) => ({
  org: demo.org,
  projects: demo.projects,
  user: demo.currentUser,
  notifications: demo.notifications,
  unreadCount: demo.notifications.filter((n) => n.unread).length,
  notificationsOpen: false,
  ...extra,
});

/* ------------------------------------------------------------ Public pages */
router.get('/', (req, res) => res.render('pages/landing', { title: 'J-Brixa — Work tracking with your own address' }));

router.get('/sign-in', (req, res) => res.render('auth/sign-in', { title: 'Sign in · J-Brixa' }));
router.post('/sign-in', (req, res) => res.redirect('/home')); // TODO: plug in your auth

router.get('/sign-up/organization', (req, res) => {
  // The landing page "Claim your address" form sends ?subdomain=yourteam
  const subdomain = String(req.query.subdomain || 'acme').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 32) || 'acme';
  const name = subdomain === 'acme' ? 'Acme' : subdomain.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  res.render('auth/create-organization', { title: 'Create your organization · J-Brixa', email: demo.currentUser.email, subdomain, name });
});
router.post('/sign-up/organization', (req, res) => res.redirect('/home')); // TODO: create the org

/* ------------------------------------------------------------ App pages */
router.get('/home', (req, res) =>
  res.render('app/home', shell({
    title: 'Home · Acme', active: 'home', crumbs: ['Acme', 'Home'],
    notificationsOpen: req.query.notifications === 'open', // /home?notifications=open shows the panel as in the Figma frame
    dashboard: demo.dashboard,
  }))
);

router.get('/board', (req, res) =>
  res.render('app/board', shell({
    title: 'Board · Website relaunch', active: 'board', crumbs: ['Acme', 'Website relaunch', 'Board'],
    board: demo.board,
  }))
);

router.get('/backlog', (req, res) =>
  res.render('app/backlog', shell({
    title: 'Backlog · Website relaunch', active: 'backlog', crumbs: ['Acme', 'Website relaunch', 'Backlog'],
    backlog: demo.backlog,
  }))
);

router.get('/issues', (req, res) =>
  res.render('app/issues', shell({
    title: 'Issues · Website relaunch', active: 'issues', crumbs: ['Acme', 'Website relaunch', 'Issues'],
    issues: demo.issueList, board: demo.board,
  }))
);

router.get('/issues/:key', (req, res, next) => {
  const issue = demo.issues[req.params.key.toUpperCase()];
  if (!issue) return next();
  res.render(`app/${issue.view}`, shell({
    title: `${issue.key} ${issue.title}`, active: 'issues', crumbs: ['Acme', 'Website relaunch', issue.key],
    issue,
  }));
});

router.get('/roadmap', (req, res) =>
  res.render('app/roadmap', shell({
    title: 'Roadmap · Website relaunch', active: 'roadmap', crumbs: ['Acme', 'Website relaunch', 'Roadmap'],
    roadmap: demo.roadmap,
  }))
);

router.get('/members', (req, res) =>
  res.render('app/members', shell({
    title: 'Members · Acme', active: 'members', crumbs: ['Acme', 'Organization', 'Members'],
    members: demo.members,
  }))
);

router.get('/account/notifications', (req, res) =>
  res.render('app/account', shell({
    title: 'Notifications · Your account', active: null, crumbs: ['Acme', 'Your account', 'Notifications'],
    account: demo.account,
  }))
);

router.get('/settings/security', (req, res) =>
  res.render('app/security', shell({
    title: 'Security and audit · Acme', active: 'security', crumbs: ['Acme', 'Organization', 'Security and audit'],
    security: demo.security, org: demo.org,
  }))
);

router.get('/settings/developer', (req, res) =>
  res.render('app/developer', shell({
    title: 'Developer · Acme', active: 'developer', crumbs: ['Acme', 'Organization', 'Developer'],
    developer: demo.developer,
  }))
);

/* Screens whose Figma frames are still empty: render a placeholder inside the app shell. */
const placeholders = {
  '/agents': { active: 'agents', name: 'Agents', crumb: 'Website relaunch', blurb: 'Org-wide view of every AI agent, what it is working on and its usage.' },
  '/settings/agents': { active: 'agent-controls', name: 'AI agent controls', crumb: 'Organization', blurb: 'Turn agents on, choose which repos they can use and set monthly limits.' },
  '/settings/sso': { active: 'sso', name: 'SSO and domain', crumb: 'Organization', blurb: 'Single sign-on with Okta or Azure AD, and a custom domain for your organization.' },
};
Object.entries(placeholders).forEach(([path, p]) => {
  router.get(path, (req, res) =>
    res.render('app/placeholder', shell({ title: `${p.name} · Acme`, active: p.active, crumbs: ['Acme', p.crumb, p.name], placeholder: p }))
  );
});

module.exports = router;
