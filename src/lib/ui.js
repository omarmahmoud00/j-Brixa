/**
 * Small HTML helpers shared by every EJS view (exposed on app.locals).
 * They return trusted HTML strings, so print them with <%- ... %>.
 */
const { icon } = require('./icons');

const esc = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const STATUS = {
  todo: { label: 'To Do', cls: 'todo' },
  progress: { label: 'In Progress', cls: 'progress' },
  review: { label: 'In Review', cls: 'review' },
  done: { label: 'Done', cls: 'done' },
};

const TYPES = {
  epic: 'Epic',
  story: 'Story',
  task: 'Task',
  bug: 'Bug',
  subtask: 'Subtask',
};

/** Round avatar with initials. `person` = { initials, tone, name }. size: xs | sm | md | lg */
function avatar(person, size = 'sm', extra = '') {
  if (!person) return '';
  const label = person.fullName || person.name || person.initials;
  return `<span class="avatar avatar--${size} tone-${person.tone || 'gray'}${extra ? ' ' + extra : ''}" title="${esc(label)}">${esc(person.initials)}</span>`;
}

/** Status pill: todo | progress | review | done */
function status(key, opts = {}) {
  const s = STATUS[key] || STATUS.todo;
  if (opts.select) {
    return `<button type="button" class="pill pill--${s.cls} pill--select" data-status-menu>${s.label}${icon('chevron-down', { size: 12, stroke: 2 })}</button>`;
  }
  return `<span class="pill pill--${s.cls}">${s.label}</span>`;
}

/** Small coloured square showing the issue type. */
function type(key) {
  return `<span class="type type--${key}" title="${TYPES[key] || key}" aria-label="${TYPES[key] || key}"></span>`;
}

/** Monospace issue key, optionally linked. */
function key(issueKey, href) {
  const inner = `<span class="key">${esc(issueKey)}</span>`;
  return href ? `<a class="key-link" href="${href}">${inner}</a>` : inner;
}

/** Priority bars: high | medium | low */
function priority(level = 'medium') {
  const filled = { high: 3, medium: 2, low: 1 }[level] || 2;
  const bars = [0, 1, 2]
    .map((i) => `<rect x="${1 + i * 4}" y="${9 - i * 3}" width="2.6" height="${3 + i * 3}" rx=".8" class="${i < filled ? 'on' : ''}"/>`)
    .join('');
  return `<svg class="prio prio--${level}" width="13" height="13" viewBox="0 0 13 13" role="img" aria-label="Priority: ${level}">${bars}</svg>`;
}

/** Coloured dot + epic name. */
function epic(e, opts = {}) {
  if (!e) return '';
  const cls = opts.small ? ' epic-tag--sm' : '';
  return `<span class="epic-tag${cls}"><span class="dot c-${e.color}"></span>${esc(e.name)}</span>`;
}

/** Label chip ("auth", "email" …) */
function label(text) {
  return `<span class="label">${esc(text)}</span>`;
}

/** iOS-style switch backed by a real checkbox. */
function toggle(name, checked, ariaLabel) {
  return `<label class="switch"><input type="checkbox" name="${esc(name)}"${checked ? ' checked' : ''} aria-label="${esc(ariaLabel || name)}"><span class="switch__track"></span></label>`;
}

/** Project key chip (ACME, MOB). dark=true for the active project. */
function projectChip(k, dark) {
  return `<span class="project-chip${dark ? ' project-chip--dark' : ''}">${esc(k)}</span>`;
}

module.exports = { esc, avatar, status, type, key, priority, epic, label, toggle, projectChip, STATUS, TYPES };
