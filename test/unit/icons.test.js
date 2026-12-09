const { test, describe } = require('node:test');
const assert = require('node:assert/strict');

const { icon, iconNames } = require('../../src/lib/icons');

describe('icon', () => {
  test('renders an svg with the defaults (16px, stroke 1.75)', () => {
    const html = icon('search');
    assert.match(html, /^<svg class="icon" width="16" height="16" viewBox="0 0 24 24"/);
    assert.match(html, /stroke-width="1.75"/);
    assert.match(html, /aria-hidden="true"/);
    assert.match(html, /<circle cx="11" cy="11" r="7"\/>/);
  });

  test('size, stroke and class options are applied', () => {
    const html = icon('bell', { size: 18, stroke: 2, cls: 'muted' });
    assert.match(html, /class="icon muted"/);
    assert.match(html, /width="18" height="18"/);
    assert.match(html, /stroke-width="2"/);
  });

  test('an unknown name renders an HTML comment instead of throwing', () => {
    assert.equal(icon('nope'), '<!-- unknown icon: nope -->');
  });

  test('every registered icon renders a non-empty svg', () => {
    assert.ok(iconNames.length > 40);
    for (const name of iconNames) {
      assert.match(icon(name), /^<svg [^>]+>.+<\/svg>$/, name);
    }
  });

  test('icon names that need quoting (e.g. "switch", "external") are registered', () => {
    assert.ok(iconNames.includes('switch'));
    assert.ok(iconNames.includes('external'));
  });
});

describe('icon.google', () => {
  test('renders the four-colour G mark at 14px by default', () => {
    const html = icon.google();
    assert.match(html, /width="14" height="14"/);
    for (const colour of ['#4285F4', '#34A853', '#FBBC05', '#EA4335']) {
      assert.ok(html.includes(colour), colour);
    }
  });

  test('accepts a custom size', () => {
    assert.match(icon.google(24), /width="24" height="24"/);
  });
});
