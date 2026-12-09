const { test, describe } = require('node:test');
const assert = require('node:assert/strict');

const ui = require('../../src/lib/ui');

describe('esc', () => {
  test('escapes all five HTML-significant characters', () => {
    assert.equal(ui.esc(`<a href="x" title='y'>&</a>`), '&lt;a href=&quot;x&quot; title=&#39;y&#39;&gt;&amp;&lt;/a&gt;');
  });

  test('returns plain text unchanged', () => {
    assert.equal(ui.esc('Sign in'), 'Sign in');
  });

  test('turns null and undefined into an empty string', () => {
    assert.equal(ui.esc(null), '');
    assert.equal(ui.esc(undefined), '');
  });

  test('keeps 0 and false (only null and undefined are blank)', () => {
    assert.equal(ui.esc(0), '0');
    assert.equal(ui.esc(false), 'false');
  });
});

describe('avatar', () => {
  test('returns an empty string when there is no person', () => {
    assert.equal(ui.avatar(null), '');
    assert.equal(ui.avatar(undefined), '');
  });

  test('renders initials, tone and the default size', () => {
    const html = ui.avatar({ initials: 'SA', tone: 'blue', fullName: 'Sara Ali' });
    assert.equal(html, '<span class="avatar avatar--sm tone-blue" title="Sara Ali">SA</span>');
  });

  test('uses the requested size', () => {
    assert.match(ui.avatar({ initials: 'OM', tone: 'orange' }, 'lg'), /class="avatar avatar--lg tone-orange"/);
  });

  test('falls back to the gray tone when none is given', () => {
    assert.match(ui.avatar({ initials: 'XX' }), /tone-gray/);
  });

  test('appends extra classes', () => {
    assert.match(ui.avatar({ initials: 'XX' }, 'sm', 'is-active'), /tone-gray is-active"/);
  });

  test('title prefers fullName, then name, then initials', () => {
    assert.match(ui.avatar({ initials: 'A', name: 'Al', fullName: 'Alice' }), /title="Alice"/);
    assert.match(ui.avatar({ initials: 'A', name: 'Al' }), /title="Al"/);
    assert.match(ui.avatar({ initials: 'A' }), /title="A"/);
  });

  test('escapes user-controlled text', () => {
    const html = ui.avatar({ initials: '<b>', fullName: '"x"' });
    assert.ok(!html.includes('<b>'));
    assert.match(html, /title="&quot;x&quot;"/);
  });
});

describe('status', () => {
  for (const [key, label] of [['todo', 'To Do'], ['progress', 'In Progress'], ['review', 'In Review'], ['done', 'Done']]) {
    test(`${key} renders the "${label}" pill`, () => {
      assert.equal(ui.status(key), `<span class="pill pill--${key}">${label}</span>`);
    });
  }

  test('an unknown key falls back to To Do', () => {
    assert.equal(ui.status('nonsense'), '<span class="pill pill--todo">To Do</span>');
  });

  test('select mode renders a menu button with a chevron icon', () => {
    const html = ui.status('review', { select: true });
    assert.match(html, /^<button type="button" class="pill pill--review pill--select" data-status-menu>In Review<svg /);
  });
});

describe('type', () => {
  test('known type shows its label as title and aria-label', () => {
    assert.equal(ui.type('bug'), '<span class="type type--bug" title="Bug" aria-label="Bug"></span>');
  });

  test('unknown type falls back to the raw key', () => {
    assert.equal(ui.type('spike'), '<span class="type type--spike" title="spike" aria-label="spike"></span>');
  });
});

describe('key', () => {
  test('without href renders a plain monospace key', () => {
    assert.equal(ui.key('ACME-1'), '<span class="key">ACME-1</span>');
  });

  test('with href wraps the key in a link', () => {
    assert.equal(ui.key('ACME-1', '/issues/ACME-1'), '<a class="key-link" href="/issues/ACME-1"><span class="key">ACME-1</span></a>');
  });

  test('escapes the key text', () => {
    assert.equal(ui.key('<x>'), '<span class="key">&lt;x&gt;</span>');
  });
});

describe('priority', () => {
  const filledBars = (html) => (html.match(/class="on"/g) || []).length;

  test('high fills 3 bars', () => {
    const html = ui.priority('high');
    assert.equal(filledBars(html), 3);
    assert.match(html, /prio--high/);
    assert.match(html, /aria-label="Priority: high"/);
  });

  test('medium fills 2 bars', () => {
    assert.equal(filledBars(ui.priority('medium')), 2);
  });

  test('low fills 1 bar', () => {
    assert.equal(filledBars(ui.priority('low')), 1);
  });

  test('defaults to medium', () => {
    assert.equal(ui.priority(), ui.priority('medium'));
  });

  test('an unknown level fills 2 bars', () => {
    assert.equal(filledBars(ui.priority('urgent')), 2);
  });

  test('always draws exactly 3 bars', () => {
    assert.equal((ui.priority('low').match(/<rect /g) || []).length, 3);
  });
});

describe('epic', () => {
  const e = { name: 'Sign-in & accounts', color: 'violet' };

  test('returns an empty string without an epic', () => {
    assert.equal(ui.epic(null), '');
  });

  test('renders the coloured dot and escaped name', () => {
    assert.equal(ui.epic(e), '<span class="epic-tag"><span class="dot c-violet"></span>Sign-in &amp; accounts</span>');
  });

  test('small option adds the small modifier', () => {
    assert.match(ui.epic(e, { small: true }), /^<span class="epic-tag epic-tag--sm">/);
  });
});

describe('label', () => {
  test('wraps and escapes the text', () => {
    assert.equal(ui.label('a<b'), '<span class="label">a&lt;b</span>');
  });
});

describe('toggle', () => {
  test('unchecked switch has no checked attribute', () => {
    const html = ui.toggle('digest', false, 'Daily digest');
    assert.ok(!html.includes('checked'));
    assert.match(html, /name="digest"/);
    assert.match(html, /aria-label="Daily digest"/);
  });

  test('checked switch has the checked attribute', () => {
    assert.match(ui.toggle('digest', true), /name="digest" checked /);
  });

  test('aria-label falls back to the field name', () => {
    assert.match(ui.toggle('digest', false), /aria-label="digest"/);
  });

  test('escapes the field name', () => {
    assert.match(ui.toggle('a"b', false), /name="a&quot;b"/);
  });
});

describe('projectChip', () => {
  test('light chip by default', () => {
    assert.equal(ui.projectChip('ACME'), '<span class="project-chip">ACME</span>');
  });

  test('dark chip for the active project', () => {
    assert.equal(ui.projectChip('ACME', true), '<span class="project-chip project-chip--dark">ACME</span>');
  });
});

test('exports the status and type lookup tables', () => {
  assert.deepEqual(Object.keys(ui.STATUS), ['todo', 'progress', 'review', 'done']);
  assert.deepEqual(Object.keys(ui.TYPES), ['epic', 'story', 'task', 'bug', 'subtask']);
});
