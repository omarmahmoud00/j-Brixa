/* J-Brixa UI — small, dependency-free interactions for the EJS views. */
(function () {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ---------- Toast ---------- */
  const toastEl = $('[data-toast]');
  let toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2200);
  }
  $$('[data-toast-msg]').forEach((el) =>
    el.addEventListener('click', (e) => {
      if (el.getAttribute('href') === '#') e.preventDefault();
      toast(el.dataset.toastMsg);
    })
  );

  /* ---------- Copy to clipboard ---------- */
  $$('[data-copy]').forEach((btn) =>
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        toast('Copied to clipboard');
      } catch (err) {
        toast('Copy failed — select the text instead');
      }
    })
  );

  /* ---------- Dropdowns (notifications, complete sprint) ---------- */
  function closeDropdown(dd) {
    const menu = $('[data-dropdown-menu]', dd);
    const toggle = $('[data-dropdown-toggle]', dd);
    if (menu) menu.hidden = true;
    if (toggle) toggle.setAttribute('aria-expanded', 'false');
  }
  $$('[data-dropdown]').forEach((dd) => {
    const toggle = $('[data-dropdown-toggle]', dd);
    const menu = $('[data-dropdown-menu]', dd);
    if (!toggle || !menu) return;
    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = menu.hidden;
      $$('[data-dropdown]').forEach((other) => other !== dd && closeDropdown(other));
      menu.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
    });
    menu.addEventListener('click', (e) => e.stopPropagation());
    $$('[data-dropdown-close]', dd).forEach((b) => b.addEventListener('click', () => closeDropdown(dd)));
  });
  document.addEventListener('click', () => $$('[data-dropdown]').forEach(closeDropdown));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      $$('[data-dropdown]').forEach(closeDropdown);
      closeStatusMenu();
      const app = $('[data-app]');
      if (app) app.classList.remove('is-nav-open');
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      const search = $('[data-search]');
      if (search) { e.preventDefault(); search.focus(); }
    }
  });

  /* Mark notifications read */
  const markRead = $('[data-mark-read]');
  if (markRead) {
    markRead.addEventListener('click', () => {
      $$('.notif-item.is-unread').forEach((n) => n.classList.remove('is-unread'));
      $$('.notif-item__dot').forEach((d) => d.remove());
      const dot = $('[data-unread-dot]');
      if (dot) dot.remove();
      const count = $('[data-unread-count]');
      if (count) count.textContent = '0';
    });
  }

  /* ---------- Mobile navigation ---------- */
  const app = $('[data-app]');
  const navToggle = $('[data-nav-toggle]');
  if (app && navToggle) {
    navToggle.addEventListener('click', (e) => { e.stopPropagation(); app.classList.toggle('is-nav-open'); });
    app.addEventListener('click', (e) => {
      if (app.classList.contains('is-nav-open') && !e.target.closest('.sidebar')) app.classList.remove('is-nav-open');
    });
  }

  /* ---------- Tabs ---------- */
  $$('[data-tabs]').forEach((group) => {
    const tabs = $$('[data-tab]', group);
    tabs.forEach((tab) =>
      tab.addEventListener('click', () => {
        tabs.forEach((t) => { t.classList.toggle('is-active', t === tab); t.setAttribute('aria-selected', String(t === tab)); });
        $$('[data-panel]', group).forEach((p) => { p.hidden = p.dataset.panel !== tab.dataset.tab; });
      })
    );
  });
  // Visual-only tab rows (no panels), e.g. the notification panel filter
  $$('.tabs:not([data-tabs] .tabs)').forEach((row) => {
    const tabs = $$('button.tab', row);
    if (!tabs.length || tabs.some((t) => t.dataset.tab)) return;
    tabs.forEach((t) => t.addEventListener('click', () => tabs.forEach((x) => x.classList.toggle('is-active', x === t))));
  });

  /* ---------- Segmented controls & toggle chips ---------- */
  $$('[data-segmented]').forEach((seg) => {
    const items = $$('.segmented__item', seg);
    items.forEach((it) => it.addEventListener('click', () => items.forEach((x) => x.classList.toggle('is-active', x === it))));
  });
  $$('[data-toggle-active]').forEach((chip) => chip.addEventListener('click', () => chip.classList.toggle('is-active')));

  /* ---------- Status menu on issue pages ---------- */
  const STATUSES = [['todo', 'To Do'], ['progress', 'In Progress'], ['review', 'In Review'], ['done', 'Done']];
  let statusMenu = null;
  function closeStatusMenu() { if (statusMenu) { statusMenu.remove(); statusMenu = null; } }
  $$('[data-status-menu]').forEach((pill) => {
    pill.addEventListener('click', (e) => {
      e.stopPropagation();
      if (statusMenu) return closeStatusMenu();
      statusMenu = document.createElement('div');
      statusMenu.className = 'popover status-menu';
      statusMenu.setAttribute('role', 'menu');
      STATUSES.forEach(([key, label]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'status-menu__item';
        b.innerHTML = `<span class="pill pill--${key}">${label}</span>`;
        b.addEventListener('click', () => {
          pill.className = `pill pill--${key} pill--select`;
          pill.firstChild.textContent = label;
          closeStatusMenu();
          toast(`Status changed to ${label}`);
        });
        statusMenu.appendChild(b);
      });
      const r = pill.getBoundingClientRect();
      statusMenu.style.top = `${r.bottom + window.scrollY + 6}px`;
      statusMenu.style.left = `${r.left + window.scrollX}px`;
      document.body.appendChild(statusMenu);
    });
  });
  document.addEventListener('click', closeStatusMenu);

  /* ---------- Board: drag cards between columns + filter ---------- */
  const board = $('[data-board]');
  if (board) {
    let dragged = null;
    const updateCounts = () =>
      $$('[data-column]', board).forEach((col) => {
        const n = $$('[data-card]', col).length;
        const c = $('[data-count]', col);
        if (c) c.textContent = n;
      });

    $$('[data-card]', board).forEach((card) => {
      card.addEventListener('dragstart', (e) => {
        dragged = card;
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', '');
        requestAnimationFrame(() => card.classList.add('is-dragging'));
        board.classList.add('is-dragging');
      });
      card.addEventListener('dragend', () => {
        card.classList.remove('is-dragging');
        board.classList.remove('is-dragging');
        $$('.board-col', board).forEach((c) => c.classList.remove('is-over'));
        dragged = null;
        updateCounts();
      });
    });

    $$('[data-column]', board).forEach((col) => {
      const zone = $('[data-dropzone]', col);
      col.addEventListener('dragover', (e) => {
        if (!dragged) return;
        e.preventDefault();
        $$('.board-col', board).forEach((c) => c.classList.toggle('is-over', c === col));
        const after = $$('[data-card]:not(.is-dragging)', zone).find((c) => e.clientY < c.getBoundingClientRect().top + c.offsetHeight / 2);
        const hint = $('.drop-hint', zone);
        zone.insertBefore(dragged, after || hint);
      });
      col.addEventListener('drop', (e) => {
        e.preventDefault();
        if (dragged) toast(`${$('.key', dragged).textContent} moved to ${$('.board-col__title', col).textContent}`);
      });
    });

    const filter = $('[data-board-filter]');
    if (filter) {
      filter.addEventListener('input', () => {
        const q = filter.value.trim().toLowerCase();
        $$('[data-card]', board).forEach((c) => { c.hidden = q && !c.dataset.searchText.includes(q); });
      });
    }
  }

  /* ---------- Issues list filter ---------- */
  const listFilter = $('[data-list-filter]');
  if (listFilter) {
    listFilter.addEventListener('input', () => {
      const q = listFilter.value.trim().toLowerCase();
      $$('[data-list-row]').forEach((r) => { r.hidden = q && !r.dataset.searchText.includes(q); });
    });
  }

  /* ---------- Backlog: reorder rows / move between sprint and backlog ---------- */
  const backlog = $('[data-backlog]');
  if (backlog) {
    let row = null;
    const clearMarks = () => $$('.drop-before', backlog).forEach((r) => r.classList.remove('drop-before'));
    $$('[data-row]', backlog).forEach((r) => {
      r.addEventListener('dragstart', (e) => {
        row = r;
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', '');
        requestAnimationFrame(() => r.classList.add('is-dragging'));
      });
      r.addEventListener('dragend', () => { r.classList.remove('is-dragging'); clearMarks(); row = null; });
    });
    $$('[data-sortable]', backlog).forEach((list) => {
      list.addEventListener('dragover', (e) => {
        if (!row) return;
        e.preventDefault();
        const target = $$('[data-row]:not(.is-dragging)', list).find((r) => e.clientY < r.getBoundingClientRect().top + r.offsetHeight / 2);
        clearMarks();
        if (target) target.classList.add('drop-before');
      });
      list.addEventListener('drop', (e) => {
        e.preventDefault();
        if (!row) return;
        const target = $('.drop-before', list);
        list.insertBefore(row, target || null);
        clearMarks();
      });
    });

    const collapse = $('[data-epics-collapse]', backlog);
    if (collapse) {
      collapse.addEventListener('click', () => {
        const collapsed = backlog.classList.toggle('is-collapsed');
        collapse.setAttribute('aria-label', collapsed ? 'Expand epics panel' : 'Collapse epics panel');
      });
    }
    $$('.epics-list__item', backlog).forEach((item, _, all) =>
      item.addEventListener('click', () => all.forEach((x) => x.classList.toggle('is-active', x === item)))
    );
  }

  /* ---------- Checklist progress ---------- */
  const checklist = $('[data-checklist]');
  if (checklist) {
    const boxes = $$('input[type=checkbox]', checklist);
    const update = () => {
      const done = boxes.filter((b) => b.checked).length;
      $('[data-check-done]', checklist).textContent = done;
      $('[data-check-bar]', checklist).style.width = `${Math.round((done / boxes.length) * 100)}%`;
    };
    boxes.forEach((b) => b.addEventListener('change', update));
  }

  /* ---------- Watch toggle ---------- */
  const watch = $('[data-watch]');
  if (watch) {
    watch.addEventListener('click', () => {
      const on = watch.classList.toggle('is-on');
      watch.setAttribute('aria-pressed', String(on));
      const label = $('[data-watch-label]', watch);
      const n = parseInt(label.textContent.replace(/\D/g, ''), 10) || 0;
      label.textContent = on ? `Watching · ${n + 1}` : `Watch · ${Math.max(n - 1, 0)}`;
    });
  }

  /* ---------- Attachments drop zone ---------- */
  $$('[data-dropfile]').forEach((zone) => {
    ['dragenter', 'dragover'].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.add('is-over'); }));
    ['dragleave', 'drop'].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.remove('is-over'); }));
    zone.addEventListener('drop', (e) => {
      const n = e.dataTransfer.files.length;
      if (n) toast(`${n} file${n > 1 ? 's' : ''} ready to upload`);
    });
    const input = $('input[type=file]', zone);
    if (input) input.addEventListener('change', () => input.files.length && toast(`${input.files.length} file(s) ready to upload`));
  });

  /* ---------- @mentions ---------- */
  $$('[data-mention-input]').forEach((input) => {
    const box = input.closest('.composer__box');
    const menu = $('[data-mention-menu]', box);
    if (!menu) return;
    const items = $$('[data-mention]', menu);
    let active = 0;
    const query = () => {
      const m = input.value.slice(0, input.selectionStart).match(/@(\w*)$/);
      return m ? m[1].toLowerCase() : null;
    };
    const render = () => {
      const q = query();
      if (q === null) { menu.hidden = true; return; }
      const visible = items.filter((it) => { const show = it.dataset.mention.toLowerCase().includes(q); it.hidden = !show; return show; });
      menu.hidden = visible.length === 0;
      active = Math.min(active, visible.length - 1);
      visible.forEach((it, i) => it.classList.toggle('is-active', i === active));
    };
    const pick = (it) => {
      const before = input.value.slice(0, input.selectionStart).replace(/@\w*$/, `@${it.dataset.mention.split(' ')[0]} `);
      input.value = before + input.value.slice(input.selectionStart);
      input.focus();
      input.setSelectionRange(before.length, before.length);
      menu.hidden = true;
    };
    input.addEventListener('input', render);
    input.addEventListener('focus', () => { input.setSelectionRange(input.value.length, input.value.length); render(); });
    input.addEventListener('keydown', (e) => {
      if (menu.hidden) return;
      const visible = items.filter((it) => !it.hidden);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        active = (active + (e.key === 'ArrowDown' ? 1 : -1) + visible.length) % visible.length;
        visible.forEach((it, i) => it.classList.toggle('is-active', i === active));
      } else if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        pick(visible[active]);
      }
    });
    items.forEach((it) => it.addEventListener('mousedown', (e) => { e.preventDefault(); pick(it); }));
    input.addEventListener('blur', () => setTimeout(() => { menu.hidden = true; }, 120));
  });

  /* ---------- Comment composer (adds the comment locally) ---------- */
  $$('[data-composer]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = $('.composer__input', form);
      const text = input.value.trim();
      if (!text) return input.focus();
      const list = form.parentElement.querySelector('.comments');
      if (list) {
        const li = document.createElement('li');
        li.className = 'comment';
        const avatar = $('.avatar', form).cloneNode(true);
        const body = document.createElement('div');
        body.innerHTML = '<div class="comment__head"><b>You</b> <span class="muted">just now</span></div><p class="comment__body"></p>';
        $('.comment__body', body).textContent = text;
        li.append(avatar, body);
        list.appendChild(li);
      }
      input.value = '';
      toast('Comment posted');
    });
  });

  /* ---------- Invite emails as tokens ---------- */
  $$('[data-token-input]').forEach((wrap) => {
    const field = $('[data-token-field]', wrap);
    const bindRemove = (btn) => btn.addEventListener('click', () => btn.parentElement.remove());
    $$('[data-token-remove]', wrap).forEach(bindRemove);
    const add = () => {
      const v = field.value.trim().replace(/,$/, '');
      if (!v) return;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { toast('Enter a valid email address'); return; }
      const t = document.createElement('span');
      t.className = 'token';
      t.textContent = v;
      const b = document.createElement('button');
      b.type = 'button'; b.setAttribute('aria-label', `Remove ${v}`); b.dataset.tokenRemove = '';
      b.innerHTML = '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';
      bindRemove(b);
      t.appendChild(b);
      wrap.insertBefore(t, field);
      field.value = '';
    };
    field.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(); }
      if (e.key === 'Backspace' && !field.value) { const last = field.previousElementSibling; if (last) last.remove(); }
    });
    field.addEventListener('blur', add);
    wrap.addEventListener('click', () => field.focus());
  });
  const invite = $('[data-invite]');
  if (invite) {
    invite.addEventListener('submit', (e) => {
      e.preventDefault();
      const n = $$('.token', invite).length;
      if (!n) return toast('Add at least one email');
      toast(`${n} invite${n > 1 ? 's' : ''} sent`);
      $$('.token', invite).forEach((t) => t.remove());
    });
  }

  /* ---------- Password reveal ---------- */
  $$('[data-reveal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = $(btn.dataset.reveal);
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    });
  });

  /* ---------- Subdomain availability (calls the Express API) ---------- */
  const sub = $('[data-subdomain]');
  if (sub) {
    const status = $('[data-subdomain-status]');
    const text = $('[data-subdomain-text]');
    const preview = $('[data-preview-sub]');
    const orgName = $('[data-org-name]');
    let edited = false;
    let timer;
    const check = () => {
      const name = sub.value.trim().toLowerCase();
      if (preview) preview.textContent = name || 'yourteam';
      status.className = 'subdomain-status is-checking';
      text.textContent = 'Checking…';
      clearTimeout(timer);
      timer = setTimeout(async () => {
        try {
          const res = await fetch(`/api/subdomains/check?name=${encodeURIComponent(name)}`);
          const data = await res.json();
          if (data.name !== sub.value.trim().toLowerCase()) return; // stale
          status.className = `subdomain-status ${data.available ? 'is-ok' : 'is-bad'}`;
          text.textContent = data.reason;
        } catch (err) {
          status.className = 'subdomain-status is-bad';
          text.textContent = 'Could not check right now';
        }
      }, 250);
    };
    sub.addEventListener('input', () => {
      edited = true;
      sub.value = sub.value.toLowerCase().replace(/[^a-z0-9-]/g, '');
      check();
    });
    if (orgName) {
      orgName.addEventListener('input', () => {
        if (edited) return;
        sub.value = orgName.value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 32);
        check();
      });
    }
    const form = $('[data-org-form]');
    if (form) form.addEventListener('submit', (e) => { if (status.classList.contains('is-bad')) { e.preventDefault(); sub.focus(); } });
    check();
  }

  /* ---------- Landing: nav border on scroll ---------- */
  const lpNav = $('.lp-nav');
  if (lpNav) {
    const onScroll = () => lpNav.classList.toggle('is-scrolled', window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Placeholder links ---------- */
  $$('a[href="#"]:not([data-toast-msg])').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));
  const newIssue = $('[data-new-issue]');
  if (newIssue) newIssue.addEventListener('click', () => toast('Hook “New issue” up to your create-issue form'));
})();
