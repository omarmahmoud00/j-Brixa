const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const demo = require('../../src/data/demo');
const { STATUS, TYPES } = require('../../src/lib/ui');

const PRIORITIES = ['high', 'medium', 'low'];
const VIEWS_DIR = path.join(__dirname, '..', '..', 'views', 'app');

const boardCards = demo.board.columns.flatMap((c) => c.cards);

describe('org and current user', () => {
  test('the org host is built from its subdomain', () => {
    assert.equal(demo.org.host, `${demo.org.subdomain}.j-brixa.com`);
  });

  test('the current user is a real person from the people table', () => {
    assert.equal(demo.currentUser, demo.people.omar);
    assert.equal(demo.currentUser.role, 'Owner');
  });

  test('exactly one project is active', () => {
    assert.equal(demo.projects.filter((p) => p.active).length, 1);
  });

  test('every person has an id equal to its key and initials to show', () => {
    for (const [id, person] of Object.entries(demo.people)) {
      assert.equal(person.id, id);
      assert.ok(person.initials, `${id} has no initials`);
    }
  });

  test('the only agent is Claude', () => {
    const agents = Object.values(demo.people).filter((p) => p.isAgent).map((p) => p.id);
    assert.deepEqual(agents, ['claude']);
  });
});

describe('board', () => {
  test('columns use the status keys the status pill knows', () => {
    for (const column of demo.board.columns) {
      assert.ok(column.id in STATUS, `unknown column id ${column.id}`);
    }
  });

  test('card keys are unique', () => {
    const keys = boardCards.map((c) => c.key);
    assert.equal(new Set(keys).size, keys.length);
  });

  test('every card has a known type and priority and a known epic', () => {
    const epicIds = Object.keys(demo.epics);
    for (const card of boardCards) {
      assert.ok(card.type in TYPES, `${card.key} type ${card.type}`);
      assert.ok(PRIORITIES.includes(card.priority), `${card.key} priority ${card.priority}`);
      assert.ok(epicIds.includes(card.epic.id), `${card.key} epic`);
    }
  });

  test('epic progress never has more done than total', () => {
    for (const { done, total } of demo.board.epicProgress) {
      assert.ok(done <= total);
    }
  });
});

describe('issue list', () => {
  test('contains every board card, carrying its column as the status', () => {
    for (const column of demo.board.columns) {
      for (const card of column.cards) {
        const row = demo.issueList.find((i) => i.key === card.key);
        assert.ok(row, `${card.key} missing from the list`);
        assert.equal(row.status, column.id);
      }
    }
  });

  test('keys are unique and every status is a known one', () => {
    const keys = demo.issueList.map((i) => i.key);
    assert.equal(new Set(keys).size, keys.length);
    for (const row of demo.issueList) assert.ok(row.status in STATUS, row.key);
  });

  test('every linked row points at an issue that exists', () => {
    for (const row of demo.issueList.filter((i) => i.href)) {
      const key = row.href.replace('/issues/', '');
      assert.ok(demo.issues[key], `${row.href} has no issue`);
    }
  });
});

describe('issues', () => {
  test('each issue is stored under its own key', () => {
    for (const [key, issue] of Object.entries(demo.issues)) {
      assert.equal(issue.key, key);
    }
  });

  test('each issue names a view template that exists', () => {
    for (const issue of Object.values(demo.issues)) {
      assert.ok(fs.existsSync(path.join(VIEWS_DIR, `${issue.view}.ejs`)), `${issue.key} -> ${issue.view}`);
    }
  });

  test('the four documented issue pages are present', () => {
    assert.deepEqual(Object.keys(demo.issues).sort(), ['ACME-12', 'ACME-123', 'ACME-140', 'ACME-18']);
  });

  test('every issue has a known status and type', () => {
    for (const issue of Object.values(demo.issues)) {
      assert.ok(issue.status in STATUS, issue.key);
      assert.ok(issue.type in TYPES, issue.key);
    }
  });
});

describe('notifications', () => {
  test('3 of the 4 notifications are unread (the bell badge count)', () => {
    assert.equal(demo.notifications.length, 4);
    assert.equal(demo.notifications.filter((n) => n.unread).length, 3);
  });
});

describe('backlog', () => {
  test('sprint issues use known statuses and the backlog total matches its rows', () => {
    for (const issue of demo.backlog.activeSprint.issues) {
      assert.ok(issue.status in STATUS, issue.key);
    }
    assert.ok(demo.backlog.backlog.issues.length <= demo.backlog.backlog.count);
  });
});

describe('roadmap', () => {
  test('month lengths add up to totalDays', () => {
    const sum = demo.roadmap.months.reduce((n, m) => n + m.days, 0);
    assert.equal(sum, demo.roadmap.totalDays);
  });

  test('every row starts before it ends and ends inside the timeline', () => {
    for (const row of demo.roadmap.rows) {
      assert.ok(row.start < row.end, row.epic.name);
      assert.ok(row.end <= demo.roadmap.totalDays, row.epic.name);
    }
  });

  test('progress percentages are between 0 and 100', () => {
    for (const row of demo.roadmap.rows) {
      assert.ok(row.pct >= 0 && row.pct <= 100, row.epic.name);
    }
  });

  test('today marker sits inside the timeline', () => {
    assert.ok(demo.roadmap.today >= 0 && demo.roadmap.today <= demo.roadmap.totalDays);
  });
});

describe('members', () => {
  test('each row role is one of the documented roles', () => {
    const roles = demo.members.roles.map((r) => r.name);
    for (const row of demo.members.rows) assert.ok(roles.includes(row.role), row.person.id);
  });

  test('exactly one owner', () => {
    assert.equal(demo.members.rows.filter((r) => r.role === 'Owner').length, 1);
  });

  test('pending invite rows are flagged', () => {
    assert.deepEqual(demo.members.rows.filter((r) => r.pending).map((r) => r.person.id), ['dana']);
  });
});

describe('developer', () => {
  test('masked API keys never expose the full secret', () => {
    for (const key of demo.developer.keys) {
      assert.match(key.masked, /^jbx_live_••••[0-9a-f]{4}$/);
    }
  });

  test('plan limits are never already over the limit', () => {
    for (const [name, used, limit] of demo.developer.plan.limits) {
      assert.ok(used <= limit, name);
    }
  });

  test('delivery codes are HTTP status codes', () => {
    for (const { code } of demo.developer.deliveries) assert.ok(code >= 100 && code < 600);
  });
});
