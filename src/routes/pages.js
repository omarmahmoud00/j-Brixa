const express = require('express');
const demo = require('../data/demo');

const router = express.Router();

const ORG = demo.org.name;
const PROJECT = demo.board.project.name;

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
  const subdomain = String(req.query.subdomain || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 32) || 'acme';
  const name = subdomain.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  res.render('auth/create-organization', { title: 'Create your organization · J-Brixa', email: demo.currentUser.email, subdomain, name });
});
router.post('/sign-up/organization', (req, res) => res.redirect('/home')); // TODO: create the org

/* ------------------------------------------------------------ App pages */
const placeholderPage = (p) => ({
  path: p.path, view: 'placeholder', active: p.active, title: `${p.name} · ${ORG}`, crumbs: [ORG, p.crumb, p.name], data: { placeholder: p },
});

const appPages = [
  // notifications: honours ?notifications=open, e.g. /home?notifications=open shows the panel as in the Figma frame
  { path: '/home', view: 'home', active: 'home', title: `Home · ${ORG}`, crumbs: [ORG, 'Home'], notifications: true, data: { dashboard: demo.dashboard } },
  { path: '/board', view: 'board', active: 'board', title: `Board · ${PROJECT}`, crumbs: [ORG, PROJECT, 'Board'], data: { board: demo.board } },
  { path: '/backlog', view: 'backlog', active: 'backlog', title: `Backlog · ${PROJECT}`, crumbs: [ORG, PROJECT, 'Backlog'], data: { backlog: demo.backlog } },
  { path: '/issues', view: 'issues', active: 'issues', title: `Issues · ${PROJECT}`, crumbs: [ORG, PROJECT, 'Issues'], data: { issues: demo.issueList, project: demo.board.project } },
  { path: '/roadmap', view: 'roadmap', active: 'roadmap', title: `Roadmap · ${PROJECT}`, crumbs: [ORG, PROJECT, 'Roadmap'], data: { roadmap: demo.roadmap } },
  { path: '/members', view: 'members', active: 'members', title: `Members · ${ORG}`, crumbs: [ORG, 'Organization', 'Members'], data: { members: demo.members } },
  { path: '/account/notifications', view: 'account', active: null, title: 'Notifications · Your account', crumbs: [ORG, 'Your account', 'Notifications'], data: { account: demo.account } },
  { path: '/settings/security', view: 'security', active: 'security', title: `Security and audit · ${ORG}`, crumbs: [ORG, 'Organization', 'Security and audit'], data: { security: demo.security } },
  { path: '/settings/developer', view: 'developer', active: 'developer', title: `Developer · ${ORG}`, crumbs: [ORG, 'Organization', 'Developer'], data: { developer: demo.developer } },
  // Screens whose Figma frames are still empty: render a placeholder inside the app shell.
  placeholderPage({ path: '/agents', active: 'agents', name: 'Agents', crumb: PROJECT, blurb: 'Org-wide view of every AI agent, what it is working on and its usage.' }),
  placeholderPage({ path: '/settings/agents', active: 'agent-controls', name: 'AI agent controls', crumb: 'Organization', blurb: 'Turn agents on, choose which repos they can use and set monthly limits.' }),
  placeholderPage({ path: '/settings/sso', active: 'sso', name: 'SSO and domain', crumb: 'Organization', blurb: 'Single sign-on with Okta or Azure AD, and a custom domain for your organization.' }),
];

appPages.forEach(({ path, view, data, notifications, ...page }) => {
  router.get(path, (req, res) =>
    res.render(`app/${view}`, shell({
      ...page, ...data,
      notificationsOpen: Boolean(notifications) && req.query.notifications === 'open',
    }))
  );
});

router.get('/issues/:key', (req, res, next) => {
  const issue = demo.issues[req.params.key.toUpperCase()];
  if (!issue) return next();
  res.render(`app/${issue.view}`, shell({
    title: `${issue.key} ${issue.title}`, active: 'issues', crumbs: [ORG, PROJECT, issue.key],
    issue,
  }));
});

module.exports = router;
