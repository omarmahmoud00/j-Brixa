/**
 * Demo content taken from the Figma design. Every view reads from here, so you can
 * swap these objects for real database queries without touching the templates.
 */

const people = {
  omar: { id: 'omar', name: 'Omar', fullName: 'Omar', initials: 'OM', tone: 'orange', email: 'omar@acme.com', role: 'Owner' },
  sara: { id: 'sara', name: 'Sara', fullName: 'Sara Ali', initials: 'SA', tone: 'blue', email: 'sara@acme.com', role: 'Admin' },
  lina: { id: 'lina', name: 'Lina', fullName: 'Lina Khalil', initials: 'LK', tone: 'green', email: 'lina@acme.com', role: 'Member' },
  yusuf: { id: 'yusuf', name: 'Yusuf', fullName: 'Yusuf Tan', initials: 'YT', tone: 'violet', email: 'yusuf@acme.com', role: 'Member' },
  dana: { id: 'dana', name: 'dana@acme.com', fullName: 'dana@acme.com', initials: 'DN', tone: 'gray', email: 'dana@acme.com', role: 'Member' },
  liam: { id: 'liam', name: 'Liam', fullName: 'Liam Moore', initials: 'LM', tone: 'gray', email: 'liam@acme.com', role: 'Member' },
  claude: { id: 'claude', name: 'Claude', fullName: 'Claude', initials: 'C', tone: 'agent', isAgent: true },
  // Integrations that show up as actors in activity feeds
  github: { id: 'github', name: 'GitHub', initials: 'GH', tone: 'dark' },
  jbrixa: { id: 'jbrixa', name: 'J-Brixa', initials: 'J', tone: 'orange' },
};

const epics = {
  signin: { id: 'signin', name: 'Sign-in & accounts', color: 'violet' },
  orgs: { id: 'orgs', name: 'Organizations', color: 'orange' },
  members: { id: 'members', name: 'Members & roles', color: 'teal' },
  notifications: { id: 'notifications', name: 'Notifications', color: 'amber' },
  collaboration: { id: 'collaboration', name: 'Collaboration', color: 'green' },
  attachments: { id: 'attachments', name: 'Attachments', color: 'rose' },
  github: { id: 'github', name: 'GitHub integration', color: 'ink' },
  governance: { id: 'governance', name: 'Governance', color: 'blue' },
};

const org = { name: 'Acme', subdomain: 'acme', host: 'acme.j-brixa.com' };

const projects = [
  { key: 'ACME', name: 'Website relaunch', active: true },
  { key: 'MOB', name: 'Mobile app' },
];

const currentUser = people.omar;

/* ---------------------------------------------------------------- Board */
const board = {
  project: projects[0],
  team: [people.omar, people.sara, people.lina, people.yusuf],
  epicProgress: [
    { epic: epics.signin, done: 3, total: 7 },
    { epic: epics.orgs, done: 2, total: 4 },
    { epic: epics.members, done: 1, total: 5 },
  ],
  columns: [
    {
      id: 'todo', title: 'To Do', dot: 'todo',
      cards: [
        { key: 'ACME-34', type: 'task', title: 'Reset password email', labels: ['auth', 'email'], epic: epics.signin, due: 'Dec 12', assignee: people.sara, priority: 'high' },
        { key: 'ACME-19', type: 'bug', title: 'Invite link expires before it is opened', labels: ['invites'], epic: epics.members, severity: 'Major · Dec 9', assignee: people.yusuf, priority: 'high' },
        { key: 'ACME-15', type: 'story', title: 'Profile photo upload', labels: ['profile'], epic: epics.signin, points: 3, assignee: people.lina, priority: 'low' },
      ],
    },
    {
      id: 'progress', title: 'In Progress', dot: 'progress',
      cards: [
        { key: 'ACME-12', type: 'story', title: 'Sign in with GitHub', labels: ['auth'], epic: epics.signin, points: 5, assignee: people.omar, priority: 'high', href: '/issues/ACME-12' },
        { key: 'ACME-9', type: 'story', title: 'Subdomain availability check', labels: ['orgs'], epic: epics.orgs, points: 3, assignee: people.sara, priority: 'medium' },
      ],
    },
    {
      id: 'review', title: 'In Review', dot: 'review',
      cards: [
        { key: 'ACME-7', type: 'story', title: 'Invite teammates by email', labels: ['invites', 'email'], epic: epics.members, points: 5, assignee: people.sara, priority: 'medium' },
        { key: 'ACME-20', type: 'task', title: 'Role permissions for Admin', labels: ['roles'], epic: epics.members, due: 'Dec 15', assignee: people.lina, priority: 'medium' },
      ],
    },
    {
      id: 'done', title: 'Done', dot: 'done',
      cards: [
        { key: 'ACME-3', type: 'task', title: 'Create organization on signup', labels: ['orgs'], epic: epics.orgs, points: 3, assignee: people.omar, priority: 'high' },
        { key: 'ACME-4', type: 'task', title: 'Email verification', labels: ['auth', 'email'], epic: epics.signin, doneOn: 'Done Dec 5', assignee: people.lina, priority: 'medium' },
        { key: 'ACME-5', type: 'subtask', title: 'Verification email template', labels: ['email'], epic: epics.signin, doneOn: 'Done Dec 4', assignee: people.yusuf, priority: 'low' },
      ],
    },
  ],
};

/* ---------------------------------------------------------------- Issues */
const issues = {
  'ACME-12': {
    view: 'issue',
    key: 'ACME-12', type: 'story', title: 'Sign in with GitHub', status: 'progress', epic: epics.signin,
    description: [
      'Let people sign in with their GitHub account. If the GitHub email matches an existing account, sign them in to that account instead of creating a new one.',
      'Done when: the button shows on the sign-in page, the callback works, and the matching-email case is covered by tests.',
    ],
    subtasks: [
      { key: 'ACME-31', title: 'OAuth callback route', status: 'done', assignee: people.omar },
      { key: 'ACME-32', title: 'Match existing account by email', status: 'progress', assignee: people.omar },
      { key: 'ACME-33', title: 'Sign-in button and error states', status: 'todo', assignee: people.sara },
    ],
    comments: [
      { author: people.sara, when: 'yesterday', body: 'If the GitHub account has no public email, we should ask for one before creating the account.' },
      { author: people.omar, when: '3 hours ago', body: 'Good call — I added that to ACME-32. The callback route is merged.' },
    ],
    activity: [
      { who: 'Omar', what: 'changed status to In Progress', when: '3h' },
      { who: 'Omar', what: 'completed ACME-31', when: '5h' },
      { who: 'Sara', what: 'set priority to High', when: '1d' },
    ],
    details: {
      status: 'progress', priority: 'High', assignee: people.omar, reporter: people.sara, type: 'story',
      points: 5, due: 'Dec 18, 2026', epic: epics.signin, labels: ['auth', 'backend'],
      meta: 'Created Dec 1 by Sara · Updated 2 hours ago',
    },
  },

  'ACME-18': {
    view: 'issue-collab',
    key: 'ACME-18', type: 'story', title: 'Due-date reminders', status: 'progress', epic: epics.notifications,
    viewers: [people.sara, people.lina],
    watchers: [{ person: people.omar, you: true }, { person: people.sara }, { person: people.lina }],
    description: "Send a reminder before an issue's due date to its assignee and watchers. Respect each person's notification settings and skip issues already marked Done.",
    checklist: [
      { text: 'Pick the send time', done: true },
      { text: 'Reminder email template', done: true },
      { text: 'Skip issues already Done', done: true },
      { text: 'Honor notification settings', done: false },
      { text: 'Add to the daily digest', done: false },
    ],
    attachments: [
      { name: 'reminder-email.png', meta: 'Image · 240 KB', kind: 'image' },
      { name: 'timing-rules.pdf', meta: '1.2 MB', kind: 'pdf' },
    ],
    uploadLimit: '25 MB',
    comments: [
      { author: people.sara, when: '25 min ago', mention: '@Omar', body: 'should reminders go out 24 hours before, or at 8:00 on the due day?' },
    ],
    draft: '8:00 on the due day. Looping in @li',
    typing: 'Sara is typing …',
    mentionSuggestions: [people.lina, people.liam],
    details: { assignee: 'Omar', reporter: 'Sara', priority: 'High', due: 'Today, Dec 8', sprint: 'Sprint 4', epic: 'Notifications' },
  },

  'ACME-123': {
    view: 'issue-github',
    key: 'ACME-123', type: 'story', title: 'Add validation to the signup page', status: 'review',
    blockedBy: { key: 'ACME-119', title: 'Rate-limit the signup endpoint', status: 'In Review' },
    autoMoved: 'Moved to In Review when PR #42 opened',
    description: 'Validate email, password and organization name on the signup form before submit. Show the error next to the field it belongs to.',
    links: [
      { relation: 'Is blocked by', danger: true, key: 'ACME-119', type: 'task', title: 'Rate-limit the signup endpoint', status: 'review' },
      { relation: 'Blocks', key: 'ACME-130', type: 'story', title: 'Signup analytics events', status: 'todo' },
      { relation: 'Relates to', key: 'ACME-98', type: 'story', title: 'Password strength meter', status: 'done' },
      { relation: 'Duplicates', key: 'ACME-127', type: 'bug', title: 'Signup accepts an empty org name', status: 'todo' },
    ],
    activity: [
      { actor: people.github, who: 'GitHub', html: 'linked pull request #42', when: '40 min' },
      { actor: people.jbrixa, who: 'J-Brixa', html: 'moved status to In Review (PR opened)', when: '40 min' },
      { actor: { ...people.github, fullName: 'Omar via GitHub' }, who: 'Omar', html: 'pushed 3 commits to <code>acme-123-add-validation</code>', when: '1 h' },
      { actor: { ...people.github, fullName: 'Omar via GitHub' }, who: 'Omar', html: 'created branch <code>acme-123-add-validation</code>', when: '3 h' },
      { actor: people.sara, who: 'Sara', html: 'linked as blocked by <code>ACME-119</code>', when: '1 d' },
    ],
    dev: {
      repo: 'acme/web-app',
      pr: { number: 42, title: 'Add signup validation', checks: 'All 4 checks passed', note: 'Omar wants to merge 3 commits · review requested from Sara' },
      branch: 'acme-123-add-validation',
      commits: '3 · latest 40 min ago',
    },
    details: [
      ['Assignee', 'Omar'], ['Reviewer', 'Sara'], ['Priority', 'High'], ['Epic', 'Sign-in & accounts'], ['Due date', 'Dec 15, 2026'],
    ],
  },

  'ACME-140': {
    view: 'issue-agent',
    key: 'ACME-140', type: 'story', title: 'Add validation to the invite form', status: 'progress',
    assignee: people.claude, owner: people.omar,
    agent: {
      started: 'Started 26 min ago',
      steps: [
        { label: 'Queued', state: 'done' },
        { label: 'Working', state: 'done' },
        { label: 'Pull request opened', state: 'done' },
        { label: 'Waiting for review', state: 'current' },
        { label: 'Done', state: 'todo' },
      ],
    },
    conversation: [
      { author: people.omar, when: '28 min ago', body: '@claude add validation to the invite form' },
      { author: people.claude, when: '27 min ago', body: 'Picked this up. I will validate the email list and role before submit and show errors next to each field.', agent: true },
      { author: people.omar, when: '9 min ago', body: 'Also reject emails outside @acme.com when the login rule is on.' },
      { author: people.claude, when: '4 min ago', body: 'Done — pushed 1 commit to the pull request. The domain check reads the organization login rules.', agent: true },
    ],
    pr: { number: 51, title: 'Validate invite form fields', checks: 'All 4 checks passed · 4 commits' },
    timeline: [
      { text: 'Picked up the issue', when: '27 min ago', tone: 'gray' },
      { text: 'Created branch <code>acme-140-invite-validation</code>', when: '26 min ago', tone: 'ink' },
      { text: 'Pushed 3 commits', when: '15 min ago', tone: 'ink' },
      { text: 'Opened pull request #51', when: '12 min ago', tone: 'orange' },
      { text: 'Pushed 1 commit after your reply', when: '4 min ago', tone: 'ink' },
      { text: 'Checks passed <code>4 of 4</code>', when: '2 min ago', tone: 'green' },
    ],
  },
};

/* Flat list used by the Issues (list) page */
const issueList = [
  ...board.columns.flatMap((c) => c.cards.map((card) => ({ ...card, status: c.id }))),
  { key: 'ACME-18', type: 'story', title: 'Due-date reminders', status: 'progress', epic: epics.notifications, assignee: people.omar, priority: 'high', due: 'Dec 8', href: '/issues/ACME-18' },
  { key: 'ACME-123', type: 'story', title: 'Add validation to the signup page', status: 'review', epic: epics.signin, assignee: people.omar, priority: 'high', due: 'Dec 15', href: '/issues/ACME-123' },
  { key: 'ACME-140', type: 'story', title: 'Add validation to the invite form', status: 'progress', epic: epics.members, assignee: people.claude, priority: 'medium', href: '/issues/ACME-140' },
];

/* ---------------------------------------------------------------- Dashboard */
const dashboard = {
  greeting: 'Good morning, Omar',
  subline: 'Tuesday, December 8 · Sprint 4 ends in 9 days',
  stats: [
    { label: 'My open issues', value: 8, note: '3 in this sprint', dot: 'progress' },
    { label: 'Overdue', value: 2, note: 'Oldest: ACME-19, 1 day', dot: 'danger', danger: true },
    { label: 'Completed this week', value: 5, note: '2 more than last week', dot: 'done' },
  ],
  myIssues: [
    { key: 'ACME-19', type: 'bug', title: 'Invite link expires before it is opened', status: 'todo', due: '1 day', overdue: true },
    { key: 'ACME-18', type: 'story', title: 'Due-date reminders', status: 'progress', due: 'Dec 8 · today', overdue: true, href: '/issues/ACME-18' },
    { key: 'ACME-12', type: 'story', title: 'Sign in with GitHub', status: 'progress', due: 'Dec 18', href: '/issues/ACME-12' },
    { key: 'ACME-22', type: 'task', title: 'Daily digest email', status: 'todo', due: 'Dec 19' },
    { key: 'MOB-4', type: 'story', title: 'Push notification opt-in', status: 'review', due: 'Dec 21' },
    { key: 'ACME-26', type: 'task', title: 'Watch / unwatch button', status: 'todo', due: 'Jan 6' },
  ],
  activity: [
    { who: people.lina, html: '<b>Lina</b> moved <code>ACME-7</code> to In Review', when: '1 hour ago · Website relaunch' },
    { who: people.yusuf, html: '<b>Yusuf</b> attached 2 files to <code>MOB-4</code>', when: '2 hours ago · Mobile app' },
    { who: people.sara, html: '<b>Sara</b> started Sprint 4 with 9 issues in <code>ACME</code>', when: 'Yesterday · Website relaunch' },
    { who: people.omar, html: '<b>You</b> commented on <code>ACME-12</code>', when: 'Yesterday · Website relaunch' },
  ],
};

const notifications = [
  { who: people.sara, html: 'Sara mentioned you on <code>ACME-7</code>', when: '12 min ago', unread: true },
  { who: people.lina, html: 'Lina assigned you <code>ACME-18</code>', when: '40 min ago', unread: true },
  { who: people.omar, html: 'Due today: <code>ACME-18</code>', when: 'Reminder · 8:00', unread: true },
  { who: people.yusuf, html: 'Yusuf changed status of a watched issue <code>MOB-4</code>', when: 'Yesterday' },
];

/* ---------------------------------------------------------------- Backlog */
const backlog = {
  epics: [
    { name: 'All issues', count: 27, all: true },
    { epic: epics.notifications, done: 6, total: 11 },
    { epic: epics.signin, done: 3, total: 7 },
    { epic: epics.collaboration, done: 1, total: 6 },
    { epic: epics.attachments, done: 0, total: 3 },
  ],
  activeSprint: {
    name: 'Sprint 4', state: 'Active', dates: 'Dec 8 – Dec 19', summary: '5 issues · 18 pts',
    goal: 'ship notifications — bell, email and reminders.',
    unfinished: 3,
    issues: [
      { key: 'ACME-16', type: 'story', title: 'Notification bell with read / unread', epic: epics.notifications, status: 'done', points: 3, assignee: people.sara },
      { key: 'ACME-17', type: 'story', title: 'Choose which notifications you receive', epic: epics.notifications, status: 'progress', points: 5, assignee: people.lina },
      { key: 'ACME-18', type: 'story', title: 'Due-date reminders', epic: epics.notifications, status: 'progress', points: 3, assignee: people.omar, href: '/issues/ACME-18' },
      { key: 'ACME-22', type: 'task', title: 'Daily digest email', epic: epics.notifications, status: 'todo', points: 2, assignee: people.omar },
      { key: 'ACME-12', type: 'story', title: 'Sign in with GitHub', epic: epics.signin, status: 'review', points: 5, assignee: people.omar, href: '/issues/ACME-12' },
    ],
  },
  nextSprint: { name: 'Sprint 5', state: 'Planned', dates: 'Dec 22 – Jan 2', summary: '4 issues · 13 pts' },
  backlog: {
    count: 15,
    issues: [
      { key: 'ACME-26', type: 'story', title: 'Watch / unwatch any issue', epic: epics.notifications, points: 2, assignee: people.yusuf },
      { key: 'ACME-27', type: 'story', title: 'Checklists inside an issue', epic: epics.collaboration, points: 3, assignee: people.lina },
      { key: 'ACME-28', type: 'story', title: 'Attach files to comments', epic: epics.attachments, points: 5, assignee: people.sara },
      { key: 'ACME-29', type: 'bug', title: 'Mention list misses new members', epic: epics.collaboration, points: 1, assignee: people.yusuf },
    ],
  },
};

/* ---------------------------------------------------------------- Roadmap */
// Timeline runs Dec 1 2026 → Mar 31 2027 (121 days). start/end are day offsets from Dec 1.
const roadmap = {
  subtitle: '7 epics · Dec 2026 – Mar 2027',
  totalDays: 121,
  months: [
    { name: 'December 2026', days: 31 },
    { name: 'January 2027', days: 31 },
    { name: 'February 2027', days: 28 },
    { name: 'March 2027', days: 31 },
  ],
  today: 7, // Dec 8
  rows: [
    { epic: epics.signin, progress: '3 of 7 done', start: -7, end: 19, label: 'Nov 24 – Dec 20', pct: 43 },
    { epic: epics.orgs, progress: '2 of 4 done', start: 0, end: 13, label: 'Dec 1 – Dec 14', pct: 50 },
    { epic: epics.members, progress: '1 of 5 done', start: 7, end: 30, label: 'Dec 8 – Dec 31', pct: 20, blocked: 1 },
    { epic: epics.notifications, progress: '6 of 11 done', start: 7, end: 46, label: 'Dec 8 – Jan 16', pct: 55 },
    { epic: epics.collaboration, progress: '1 of 6 done', start: 35, end: 67, label: 'Jan 5 – Feb 6', pct: 17 },
    { epic: epics.github, progress: '0 of 8 done', start: 49, end: 88, label: 'Jan 19 – Feb 27', pct: 0 },
    { epic: epics.governance, progress: '0 of 6 done', start: 70, end: 109, label: 'Feb 9 – Mar 20', pct: 0 },
  ],
};

/* ---------------------------------------------------------------- Members */
const members = {
  summary: '4 members · 1 pending invite',
  pendingInviteEmails: ['nadia@acme.com'],
  inviteLink: 'acme.j-brixa.com/invite/7Kq2…',
  rows: [
    { person: people.omar, role: 'Owner', projects: 'ACME, MOB', joined: 'Nov 20, 2026' },
    { person: people.sara, role: 'Admin', projects: 'ACME, MOB', joined: 'Nov 21, 2026' },
    { person: people.lina, role: 'Member', projects: 'ACME', joined: 'Nov 24, 2026' },
    { person: people.yusuf, role: 'Member', projects: 'ACME', joined: 'Dec 1, 2026' },
    { person: people.dana, role: 'Member', projects: '—', invited: 'Invited by Sara', joined: 'Invite sent 2 days ago', pending: true },
  ],
  roles: [
    { name: 'Owner', tone: 'dark', can: ['Everything an Admin can do', 'Transfer ownership', 'Delete the organization'] },
    { name: 'Admin', tone: 'blue', can: ['Invite and remove members', 'Change Admin and Member roles', 'Create, edit and archive projects'] },
    { name: 'Member', tone: 'gray', can: ['Work on issues in their projects', 'Comment and update issues', 'Edit their own profile'] },
  ],
};

/* ---------------------------------------------------------------- Account */
const account = {
  events: [
    { name: 'Assigned to me', hint: 'Someone gives you an issue', inApp: true, email: true },
    { name: 'Mentioned', hint: '@Omar in a comment or description', inApp: true, email: true },
    { name: 'Watched issue changes', hint: 'Status, assignee or due date', inApp: true, email: false },
    { name: 'New comment on my issues', hint: 'Issues you reported or own', inApp: true, email: false },
    { name: 'Due-date reminders', hint: 'Before an issue is due', inApp: true, email: true },
    { name: 'Sprint started or completed', hint: 'Sprints you have issues in', inApp: false, email: false },
  ],
  digestOptions: ['Every weekday at 8:00', 'Every day at 8:00', 'Mondays at 8:00', 'Never'],
  reminderOptions: ['8:00 on the due day', '24 hours before', '1 hour before'],
  connected: [
    { name: 'Email and password', detail: 'omar@acme.com', mark: '@', linked: true },
    { name: 'Google', detail: 'omar@acme.com', mark: 'G', linked: true },
    { name: 'GitHub', detail: 'Not connected', mark: 'GH', linked: false },
    { name: 'Microsoft', detail: 'Work account · omar@acme.com', mark: 'M', linked: true, isNew: true },
  ],
};

/* ---------------------------------------------------------------- Security & audit */
const security = {
  audit: [
    { when: 'Dec 8 09:42', who: people.omar, kind: 'Settings', what: 'Turned off email and password sign-in' },
    { when: 'Dec 8 09:40', who: people.omar, kind: 'Settings', what: 'Limited sign-in to @acme.com' },
    { when: 'Dec 7 17:15', who: people.sara, kind: 'Members', what: 'Changed Yusuf from Admin to Member' },
    { when: 'Dec 7 11:02', who: people.sara, kind: 'Members', what: 'Invited dana@acme.com as Member' },
    { when: 'Dec 6 16:30', who: people.lina, kind: 'Trash', what: 'Restored ACME-8 from Trash' },
    { when: 'Dec 6 10:12', who: people.omar, kind: 'Settings', what: 'Connected GitHub organization acme' },
    { when: 'Dec 5 14:48', who: people.omar, kind: 'Settings', what: 'Renamed subdomain acme-hq → acme' },
    { when: 'Dec 4 09:05', who: people.sara, kind: 'Members', what: 'Removed a former contractor' },
    { when: 'Dec 3 18:20', who: people.yusuf, kind: 'Projects', what: 'Archived project Old site' },
  ],
  totalEvents: 214,
  loginMethods: [
    { name: 'Email and password', on: false },
    { name: 'Google', on: true },
    { name: 'GitHub', on: true },
    { name: 'Microsoft', on: false },
  ],
  domains: ['@acme.com'],
  deleted: [
    { key: 'ACME-61', title: 'Old landing page copy' },
    { key: 'ACME-44', title: 'Duplicate: invite email bug' },
    { key: 'MOB-2', title: 'Splash screen spike' },
  ],
};

/* ---------------------------------------------------------------- Developer */
const developer = {
  newKey: { name: 'CI pipeline', secret: 'jbx_live_9f2c7a1e4b0d58c3' },
  keys: [
    { name: 'CI pipeline', masked: 'jbx_live_••••58c3', scopes: ['issues:read', 'issues:write'], owner: 'Organization', usage: 4 },
    { name: 'Reporting script', masked: 'jbx_live_••••a91f', scopes: ['issues:read'], owner: 'Sara', usage: 62 },
    { name: 'Slack bridge', masked: 'jbx_live_••••0c7e', scopes: ['issues:read', 'comments:write'], owner: 'Omar', usage: 88 },
  ],
  webhooks: [
    { url: 'https://ci.acme.com/hooks/j-brixa', events: ['issue.updated', 'issue.created'], health: 'Last delivery OK', ok: true, on: true },
    { url: 'https://status.acme.com/incoming', events: ['issue.updated'], health: '3 failed deliveries', ok: false, on: true },
  ],
  deliveries: [
    { code: 200, event: 'issue.updated', when: '2 min' },
    { code: 200, event: 'issue.created', when: '18 min' },
    { code: 500, event: 'issue.updated', when: '25 min' },
    { code: 200, event: 'issue.updated', when: '1 h' },
    { code: 200, event: 'issue.created', when: '2 h' },
  ],
  // The Figma file uses a [LIMIT] placeholder for plan limits — set your real numbers here.
  plan: { name: 'Free plan limits', limits: [['Projects', 2, 3], ['Members', 4, 10], ['API keys', 3, 5]] },
};

module.exports = {
  people, epics, org, projects, currentUser,
  board, issues, issueList, dashboard, notifications, backlog, roadmap, members, account, security, developer,
};
