# J-Brixa — front-end UI

Server-rendered UI for **J-Brixa**, built from the Figma file *“J-Brixa — App design + prototype”*.
It's plain **Express + EJS** with vanilla CSS and JS: no build step and no front-end framework.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000  (restarts on file changes)
# or: npm start
```

Requires Node 20.19+ (or 22.13+ / 24+).

### Docker

```bash
docker compose up --build                  # production image on http://localhost:3000
docker compose --profile dev up dev        # hot-reload dev server with the source mounted
```

Set `PORT` (shell or `.env`) to use a different port.

## Screens and routes

| Route | Screen | Figma frame |
| --- | --- | --- |
| `/` | Landing page | *(frame was empty — designed in the same style)* |
| `/sign-in` | Sign in | Phase 1 · Sign in |
| `/sign-up/organization` | Create organization (live subdomain check) | Phase 1 · Create organization |
| `/home` | Dashboard (`?notifications=open` shows the panel open) | Phase 2 · Dashboard + notifications |
| `/board` | Board with drag-and-drop | Phase 1 · Board |
| `/issues` | Issue list view | *(list view of the board)* |
| `/issues/ACME-12` | Issue detail | Phase 1 · Issue detail |
| `/issues/ACME-18` | Issue with mentions, checklist, attachments | Phase 2 · Issue — mentions, checklist, attachments |
| `/issues/ACME-123` | Issue with GitHub and linked issues | Phase 3 · Issue — GitHub and links |
| `/issues/ACME-140` | Issue handed to an AI agent | Phase 4 · Issue handed to an agent |
| `/backlog` | Backlog and sprints | Phase 2 · Backlog and sprints |
| `/roadmap` | Epic roadmap | Phase 3 · Epic roadmap |
| `/members` | Members and roles | Phase 1 · Members and roles |
| `/account/notifications` | Notifications and connected accounts | Phase 2 · Notifications and connected accounts |
| `/settings/security` | Audit log and login rules | Phase 3 · Audit log and login rules |
| `/settings/developer` | API keys and webhooks | Phase 3 · API keys and webhooks |
| `/agents`, `/settings/agents`, `/settings/sso` | Placeholders | *(Phase 4 frames are still empty)* |
| `GET /api/subdomains/check?name=` | Subdomain availability JSON | — |

## Project layout

```
server.js               standalone server (uses src/mount.js)
src/
  mount.js              mountJBrixaUI(app) — plug the UI into any Express app
  routes/pages.js       one route per screen; passes data into the views
  routes/api.js         /api/subdomains/check
  data/demo.js          all demo content from the design — swap for DB queries
  lib/icons.js          inline SVG icons:  <%- icon('bell') %>
  lib/ui.js             helpers: ui.avatar(), ui.status(), ui.type(), ui.priority() …
views/
  partials/             head, sidebar, topbar, app-start / app-end (app shell)
  app/                  the in-app screens
  auth/                 sign in, create organization
  pages/                landing, 404
public/
  css/app.css           design tokens, base styles, components, app shell
  css/pages.css         per-screen styles
  css/auth.css, landing.css
  js/app.js             interactions (drag and drop, dropdowns, tabs, mentions …)
  fonts/                self-hosted Inter, Space Grotesk, JetBrains Mono (OFL)
```

## Using it inside your Express project

**Option A — mount it.** Copy this folder into your project (for example `./j-brixa`) and run `npm install ejs` in your project. Then:

```js
const express = require('express');
const mountJBrixaUI = require('./j-brixa/src/mount');

const app = express();
// … your own middleware and routes (auth, sessions, API) …
mountJBrixaUI(app);   // adds views, static files, helpers, page routes and /api
app.listen(3000);
```

Your existing views folder is kept; `mount` adds the J-Brixa views next to it.

**Option B — copy the pieces.** Copy `views/`, `public/` and `src/lib/` into your app, set
`app.locals.icon` and `app.locals.ui` (see `src/mount.js`), and render the views from your own routes:

```js
res.render('app/board', { ...shellData, board });
```

Every app view expects the shell values that `shell()` builds in `src/routes/pages.js`:
`org`, `projects`, `user`, `notifications`, `unreadCount`, `active` (sidebar key) and `crumbs`.

### Hooking up real data

* Replace the objects in `src/data/demo.js` with database queries — the shapes are what the views read.
* `POST /sign-in` and `POST /sign-up/organization` only redirect for now; put your auth there.
* `src/routes/api.js` has the reserved and taken subdomain lists; replace `TAKEN` with a DB lookup.
* Plan limits (`developer.plan`) and the upload limit (`uploadLimit`) were `[LIMIT]` / `[SIZE LIMIT]` placeholders in Figma; set your real values in `demo.js`.

## Design notes

* **Tokens** (colours, radii, fonts) live at the top of `public/css/app.css`. The accent is `#C2410C`, the page background `#F6F6F2`, and dark panels `#16171B`.
* **Type:** Space Grotesk for headings, Inter for UI text, JetBrains Mono for issue keys and addresses.
* **Layout:** 240px sidebar and 60px top bar, as in the Figma components. Below 900px the sidebar becomes a slide-out menu.
* Some frames show a moment mid-interaction (a card being dragged, the *Complete sprint* popover open, the @mention menu open). Here those are real interactions rather than frozen states.
