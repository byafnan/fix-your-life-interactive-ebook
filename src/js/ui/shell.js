window.FL = window.FL || {};
FL.levels = FL.levels || {};

/* tiny DOM helper: h('div#id.cls', {attrs, on:{click}}, children) — strings become text nodes */
FL.h = function (sel, attrs, kids) {
  const m = sel.match(/^([a-z0-9]+)?(?:#([\w-]+))?((?:\.[\w-]+)*)$/i);
  if (!m) throw new Error('h(): selector must be tag#id.class, got "' + sel + '"');
  const ns = /^(svg|path|circle|g|line|rect|text|ellipse|polyline|polygon|defs|radialGradient|linearGradient|stop|use|tspan)$/.test(m[1]);
  const el = ns ? document.createElementNS('http://www.w3.org/2000/svg', m[1]) : document.createElement(m[1] || 'div');
  if (m[2]) el.id = m[2];
  if (m[3]) m[3].slice(1).split('.').forEach(c => el.classList.add(c));
  if (Array.isArray(attrs) || typeof attrs === 'string' || attrs instanceof Node) { kids = attrs; attrs = null; }
  if (attrs) for (const k of Object.keys(attrs)) {
    const v = attrs[k];
    if (k === 'on') { for (const e of Object.keys(v)) el.addEventListener(e, v[e]); }
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k === 'text') el.textContent = v;
    else if (v === true) el.setAttribute(k, '');
    else if (v !== false && v != null) el.setAttribute(k, v);
  }
  [].concat(kids == null ? [] : kids).forEach(c => { if (c != null && c !== false) el.appendChild(c instanceof Node ? c : document.createTextNode(String(c))); });
  return el;
};

FL.shell = (function () {
  const h = FL.h, P = FL.progress, C = FL.content, ST = FL.store;
  let S = null, persistent = true, app = null;
  const ICON = {
    back: 'M15 5l-7 7 7 7', close: 'M6 6l12 12M18 6L6 18',
    book: 'M5 4h9a4 4 0 014 4v12H9a4 4 0 01-4-4zM5 16a4 4 0 014-4h9',
    gear: 'M12 9a3 3 0 100 6 3 3 0 000-6zM4 12h2M18 12h2M12 4v2M12 18v2M6.3 6.3l1.4 1.4M16.3 16.3l1.4 1.4M6.3 17.7l1.4-1.4M16.3 7.7l1.4-1.4'
  };
  const icon = name => { const s = h('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, h('path', { d: ICON[name], fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })); return s; };
  const reduced = () => document.documentElement.classList.contains('reduced') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const words = t => (t || '').trim().split(/\s+/).filter(Boolean).length;

  function persist() { ST.save(S); }
  function commit(next) { S = next; persist(); }

  function toast(msg) {
    const t = document.getElementById('toast'); if (!t) return;
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2600);
  }

  function validateLevel(def) {
    const out = [];
    (def.cards || []).forEach((c, i, a) => {
      if (i > 0 && a[i - 1].type === c.type) out.push('cards ' + (i - 1) + '/' + i + ' share type ' + c.type);
      if (words(c.text) > 40) out.push('card ' + i + ' text over 40 words');
      if (!['read', 'interact', 'payoff', 'write'].includes(c.type)) out.push('card ' + i + ' bad type');
    });
    return out;
  }

  function applyTheme() {
    const t = S.settings.theme;
    if (t === 'auto') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme', t);
  }

  /* dot-path get/set for answers ('complaints.0') */
  function getPath(o, p) { return String(p).split('.').reduce((a, k) => (a == null ? a : a[k]), o); }
  function setPath(o, p, v) { const ks = String(p).split('.'); const last = ks.pop(); const t = ks.reduce((a, k) => a[k], o); t[last] = v; }

  /* ---------- write card helper ---------- */
  function writeCard(opts) {
    return {
      type: 'write', kicker: opts.kicker,
      render(el, ctx) {
        const max = opts.max || 280;
        const id = 'w-' + String(opts.field).replace(/\W/g, '-');
        const ta = h(opts.short ? 'input.field' : 'textarea', { id, maxlength: max, placeholder: opts.placeholder || 'A few honest words…', autocomplete: 'off' });
        ta.value = getPath(ctx.answers, opts.field) || '';
        const count = h('div.count', { 'aria-hidden': 'true' });
        const upd = () => { count.textContent = ta.value.length + ' / ' + max; };
        ta.addEventListener('input', () => { upd(); setPath(ctx.answers, opts.field, ta.value); ctx.save(); });
        upd();
        el.appendChild(h('div.write', [h('label', { for: id, text: opts.prompt }), ta, count]));
        if (opts.hint) el.appendChild(h('p.muted', { text: opts.hint }));
        ctx.done();
        ctx.setNextLabel(() => (ta.value.trim() ? 'Save' : 'Skip'));
        ta.addEventListener('input', () => ctx.refreshNext());
      }
    };
  }

  /* ---------- screens ---------- */
  function mount(node) { app.innerHTML = ''; app.appendChild(node); window.scrollTo(0, 0); if (FL._stopAll) FL._stopAll(); }

  function home() {
    // most XP reachable without bonuses: every stop plus every card after the first
    const total = C.levels.reduce((t, L) => t + P.XP_LEVEL + ((FL.levels[L.n] || { cards: [1] }).cards.length - 1) * P.XP_CARD, 0);
    const done = S.progress.completed.length;
    const trail = h('div.trail');
    const svg = h('svg.path', { 'aria-hidden': 'true' });
    trail.appendChild(svg);
    let lastAct = 0; const stops = [];
    C.levels.forEach((L, i) => {
      if (L.act !== lastAct) {
        lastAct = L.act;
        trail.appendChild(h('div.act-label', [C.acts[L.act - 1], h('span', { text: 'Act ' + L.act })]));
      }
      const isDone = S.progress.completed.includes(L.n), unlocked = P.isUnlocked(S, L.n);
      const isCur = !isDone && unlocked;
      const cls = isDone ? 'done' : isCur ? 'current' : 'locked';
      const off = Math.round((Math.sin(i * 0.9) + 1) * 22);
      const b = h('button.stop.' + cls, {
        style: { marginLeft: off + '%' }, 'aria-label': 'Level ' + L.n + ': ' + L.title + (isDone ? ', done' : unlocked ? '' : ', locked'),
        'aria-disabled': unlocked ? 'false' : 'true',
        on: { click: () => unlocked ? level(L.n) : toast('Finish the stop before this one first') }
      }, [h('span.dot', { text: isDone ? '✓' : String(L.n) }), h('span.t', [h('b', { text: L.title }), isCur ? h('small', { text: L.hook }) : null])]);
      stops.push(b); trail.appendChild(b);
    });
    const draw = () => {
      const r = trail.getBoundingClientRect();
      const pts = stops.map(s => { const d = s.querySelector('.dot').getBoundingClientRect(); return [d.left - r.left + d.width / 2, d.top - r.top + d.height / 2]; });
      if (!pts.length) return;
      let d = 'M' + pts[0].join(' ');
      for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; const my = (y0 + y1) / 2; d += ' C' + x0 + ' ' + my + ' ' + x1 + ' ' + my + ' ' + x1 + ' ' + y1; }
      const doneIdx = Math.max(0, S.progress.completed.length);
      svg.innerHTML = '';
      svg.appendChild(h('path', { d, fill: 'none', stroke: 'var(--line)', 'stroke-width': '3', 'stroke-dasharray': '2 9', 'stroke-linecap': 'round' }));
      if (doneIdx > 0) {
        let d2 = 'M' + pts[0].join(' ');
        for (let i = 1; i <= Math.min(doneIdx, pts.length - 1); i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; const my = (y0 + y1) / 2; d2 += ' C' + x0 + ' ' + my + ' ' + x1 + ' ' + my + ' ' + x1 + ' ' + y1; }
        svg.appendChild(h('path', { d: d2, fill: 'none', stroke: 'var(--lantern)', 'stroke-width': '3', 'stroke-linecap': 'round', opacity: '.7' }));
      }
    };
    const pct = Math.min(100, Math.round(S.xp / total * 100));
    const view = h('div.home.enter', [
      h('div.top', [h('span.brand', { text: 'A night-walk companion' }), h('div.row', [
        h('button.icon-btn', { 'aria-label': 'Journal', on: { click: journal } }, icon('book')),
        h('button.icon-btn', { 'aria-label': 'Settings', on: { click: settings } }, icon('gear'))])]),
      h('div.hero', [h('h1', { text: 'Fix Your Life' }), h('p', { text: done === 14 ? 'Every stop lit. Your game is ready.' : done ? done + ' of 14 stops lit. Pick up where you left off.' : '14 short stops, a few minutes each. Best read in bed, one or two a night.' })]),
      h('div.xp', [h('div.xp-bar', h('i', { style: { width: pct + '%' } })), h('span', { text: S.xp + ' XP' })]),
      trail,
      S.progress.completed.includes(14) ? h('button.btn.primary.mygame', { on: { click: () => FL.levels[14] && FL.levels[14].showGame ? FL.levels[14].showGame(ctxFor(14)) : null } }, 'Open my game sheet') : null,
      done || S.xp ? h('button.btn.ghost.reset-all', { on: { click: resetAll } }, 'Reset everything') : null
    ]);
    mount(view);
    requestAnimationFrame(draw);
    const ro = new ResizeObserver(draw); ro.observe(trail);
    FL._homeRO && FL._homeRO.disconnect(); FL._homeRO = ro;
  }

  function ctxFor(n, hooks) {
    const key = 'L' + n;
    hooks = hooks || {};
    return {
      get state() { return S; },
      answers: S.answers[key] || (S.answers[key] = {}),
      save: persist,
      done: hooks.done || (() => {}),
      next: hooks.next || (() => {}),
      xp: (k, key) => { if (P.payOnce(S, key, k)) persist(); }, // key makes each reward one-time
      reduced: reduced(),
      setNextLabel: hooks.setNextLabel || (() => {}),
      refreshNext: hooks.refreshNext || (() => {}),
      toast, home
    };
  }

  function level(n) {
    const def = FL.levels[n]; const meta = C.levels[n - 1];
    if (!def) { toast('This stop is still being built'); return; }
    const cards = def.cards;
    const saved = S.progress.cardIndex[n];
    let idx = Number.isInteger(saved) && saved > 0 ? Math.min(saved, cards.length - 1) : 0;
    let isDone = false, labelFn = null;
    const dots = h('div.dots', cards.map(() => h('i')));
    const body = h('div.lv-body');
    const backBtn = h('button.btn.ghost', { on: { click: () => go(idx - 1) } }, 'Back');
    const nextBtn = h('button.btn.primary', { on: { click: () => isDone && go(idx + 1) } }, 'Next');
    const refreshNext = () => {
      nextBtn.disabled = !isDone;
      nextBtn.textContent = labelFn ? labelFn() : idx === cards.length - 1 ? 'Finish' : 'Next';
    };
    function go(i) {
      if (i < 0) return;
      if (i >= cards.length) return finish();
      idx = i; P.reachCard(S, n, idx); persist();
      render();
    }
    function render() {
      if (FL._stopAll) FL._stopAll();
      isDone = false; labelFn = null;
      [...dots.children].forEach((d, i) => d.classList.toggle('on', i <= idx));
      backBtn.style.visibility = idx === 0 ? 'hidden' : 'visible';
      const c = cards[idx];
      const el = h('div.card.enter');
      if (c.kicker) el.appendChild(h('div.kicker', { text: c.kicker }));
      if (c.text) el.appendChild(h('div.text' + (c.small ? '.small' : ''), { text: c.text }));
      body.innerHTML = ''; body.appendChild(el);
      const ctx = ctxFor(n, { done: () => { isDone = true; refreshNext(); }, next: () => go(idx + 1), setNextLabel: f => { labelFn = f; refreshNext(); }, refreshNext });
      if (c.render) { try { c.render(el, ctx); } catch (e) { console.error(e); isDone = true; } }
      if (c.type === 'read' || c.type === 'payoff' || !c.render) isDone = true;
      refreshNext();
      window.scrollTo(0, 0);
    }
    function finish() {
      commit(P.completeLevel(S, n));
      const end = h('div.night.enter', [
        h('div.muted', { text: 'Stop ' + n + ' lit · +' + P.XP_LEVEL + ' XP' }),
        lanternSvg(),
        h('div.q', { text: meta.takeaway }),
        h('div.stack', [
          n < 14 ? h('button.btn.primary', { on: { click: () => level(n + 1) } }, 'Next stop: ' + C.levels[n].title) : null,
          h('button.btn', { on: { click: () => tomorrow() } }, 'Done for tonight'),
          h('button.btn.ghost', { on: { click: home } }, 'Back to the trail')])]);
      mount(end);
    }
    const view = h('div.level', [
      h('div.lv-head', [h('div.row', [
        h('button.icon-btn', { 'aria-label': 'Back to the trail', on: { click: home } }, icon('close')),
        h('div.lv-title', { text: n + ' · ' + meta.title }),
        h('button.btn.ghost', { style: { minHeight: '44px', padding: '0 10px', fontSize: '14px' }, on: { click: () => (idx > 0 ? tomorrow() : home()) } }, 'Done for tonight')]), dots]),
      body,
      h('div.lv-foot', [backBtn, nextBtn])
    ]);
    // swipe left on read/payoff cards = next
    let sx = null;
    body.addEventListener('pointerdown', e => {
      const c = cards[idx];
      const onFig = e.target.closest && e.target.closest('.fig, button, input, textarea');
      sx = (c.type === 'read' || c.type === 'payoff') && !onFig ? e.clientX : null;
    });
    body.addEventListener('pointerup', e => { if (sx != null && sx - e.clientX > 60 && isDone) go(idx + 1); sx = null; });
    mount(view);
    render();
  }

  function lanternSvg() {
    return h('svg.moon', { viewBox: '0 0 120 120', 'aria-hidden': 'true' }, [
      h('circle', { cx: 60, cy: 64, r: 46, fill: 'var(--lantern)', opacity: '.12' }),
      h('circle', { cx: 60, cy: 64, r: 30, fill: 'var(--lantern)', opacity: '.22' }),
      h('path', { d: 'M48 40h24l6 14v26a6 6 0 01-6 6H48a6 6 0 01-6-6V54z', fill: 'var(--lantern)' }),
      h('path', { d: 'M52 32h16v8H52z', fill: 'var(--ink)', opacity: '.8' }),
      h('path', { d: 'M60 56c6 6 6 14 0 20-6-6-6-14 0-20z', fill: 'var(--lantern-ink)', opacity: '.55' })]);
  }
  function moonSvg() {
    return h('svg.moon', { viewBox: '0 0 120 120', 'aria-hidden': 'true' }, [
      h('circle', { cx: 60, cy: 60, r: 44, fill: 'var(--moon)', opacity: '.14' }),
      h('path', { d: 'M74 24a38 38 0 1 0 22 62A32 32 0 0 1 74 24z', fill: 'var(--moon)' })]);
  }

  function tomorrow() {
    // a check-in still owed from an earlier night comes first, or it would be lost
    if (P.shouldCheckin(S, P.todayStr())) return checkin(tomorrow);
    const r = P.endSession(S, P.todayStr());
    commit(r.state);
    mount(h('div.night.enter', [moonSvg(), h('div.muted', { text: 'Carry this into tomorrow' }), h('div.q', { text: r.prompt }),
      h('p.muted', { text: 'Ask yourself once or twice during the day. Tomorrow night, I’ll ask what you noticed.' }),
      h('button.btn.primary', { on: { click: home } }, 'Good night')]));
  }

  function checkin(after) {
    const ta = h('textarea.field', { id: 'checkin', placeholder: 'Anything you noticed, even one word…', style: { minHeight: '110px' } });
    const finish = ans => { commit(P.recordCheckin(S, P.todayStr(), ans)); if (ans.trim()) toast('Saved to your journal'); (after || home)(); };
    mount(h('div.night.enter', [h('div.muted', { text: 'Welcome back. Yesterday’s question' }), h('div.q', { text: S.tomorrow.lastPrompt }),
      h('label.sr', { for: 'checkin', text: 'What did you notice?' }), ta,
      h('div.row', { style: { justifyContent: 'center' } }, [h('button.btn.ghost', { on: { click: () => finish('') } }, 'Skip'), h('button.btn.primary', { on: { click: () => finish(ta.value) } }, 'Save')])]));
  }

  function intro() {
    const pages = [
      { title: 'Hi. This is a small book you play.', body: '14 short stops, a few minutes each. Drag, flip, steer and write a line or two. No walls of text.' },
      { title: 'Big changes have three phases', phases: true },
      { title: 'Your answers stay on this device.', body: 'Nothing is sent anywhere. Every writing prompt can be skipped. Back up your answers any time in Settings.' },
      { title: 'Where the ideas come from', credit: true }
    ];
    let i = 0;
    const show = () => {
      const p = pages[i];
      const kids = [h('h2', { text: p.title })];
      if (p.body) kids.push(h('p.muted', { text: p.body }));
      if (p.phases) kids.push(h('div.stack', C.phases.map((ph, k) => h('div.panel', { style: { textAlign: 'left' } }, [h('b', { text: (k + 1) + '. ' + ph.name }), h('div.muted', { text: ph.line })]))));
      if (p.credit) kids.push(h('p.muted', { text: C.credit.text }), h('a', { href: C.credit.url, target: '_blank', rel: 'noopener', style: { color: 'var(--moon)' }, text: 'Read the original article' }));
      kids.push(h('div.row', { style: { justifyContent: 'center' } }, [
        i > 0 ? h('button.btn.ghost', { on: { click: () => { i--; show(); } } }, 'Back') : null,
        h('button.btn.primary', { on: { click: () => { if (i < pages.length - 1) { i++; show(); } else { S.introSeen = true; persist(); home(); } } } }, i < pages.length - 1 ? 'Next' : 'Start walking')]));
      mount(h('div.night.enter', [i === 0 ? lanternSvg() : null].concat(kids)));
    };
    show();
  }

  // Asks twice, because it can't be undone.
  function resetAll() {
    if (!confirm('Reset everything? All your answers, XP and progress will be erased, and you will start again from stop 1.')) return;
    if (!confirm('Are you really sure? This can’t be undone. To keep a copy, press Cancel and back up your answers in Settings first.')) return;
    ST.erase(); S = ST.defaultState(); S.introSeen = true; persist(); applyTheme(); toast('Everything reset'); home();
  }

  function settings() {
    const themeSeg = h('div.seg', { role: 'group', 'aria-label': 'Theme' }, ['auto', 'dark', 'light'].map(t =>
      h('button', { 'aria-pressed': String(S.settings.theme === t), on: { click: () => { S.settings.theme = t; persist(); applyTheme(); settings(); } } }, t === 'auto' ? 'Match device' : t[0].toUpperCase() + t.slice(1))));
    const code = h('textarea#backup.code', { readonly: true, 'aria-label': 'Backup code' });
    code.value = ST.exportCode(S);
    const restore = h('textarea#restore.code', { placeholder: 'Paste a backup code here', 'aria-label': 'Restore code' });
    let armed = false, restoreArmed = false;
    const eraseBtn = h('button.btn', { style: { color: 'var(--lantern)' }, on: { click: () => {
      if (!armed) { armed = true; eraseBtn.textContent = 'Tap again to erase everything'; return; }
      ST.erase(); S = ST.defaultState(); S.introSeen = true; persist(); applyTheme(); toast('Everything erased'); home();
    } } }, 'Erase all my answers');
    const restoreBtn = h('button.btn', { on: { click: () => {
      const st = ST.importCode(restore.value);
      if (!st) { toast('That code didn’t work'); return; }
      // restoring replaces every answer, so ask twice like Erase does
      if (!restoreArmed) { restoreArmed = true; restoreBtn.textContent = 'Tap again to replace all my answers'; return; }
      S = st; persist(); applyTheme(); toast('Restored'); home();
    } } }, 'Restore');
    mount(h('div.screen.enter', [
      h('div.top', [h('button.icon-btn', { 'aria-label': 'Back', on: { click: home } }, icon('back')), h('h2', { text: 'Settings' }), h('span', { style: { width: '44px' } })]),
      h('div.panel', [h('h3', { text: 'Theme' }), themeSeg]),
      h('div.panel.stack', [h('h3', { text: 'Back up your answers' }), h('p.muted', { text: 'Copy this code somewhere safe, like your notes app. It holds everything you wrote.' }), code,
        h('button.btn', { on: { click: () => {
          const ok = () => toast('Copied');
          try { navigator.clipboard.writeText(code.value).then(ok, () => { code.select(); toast('Selected. Copy it from here'); }); }
          catch (e) { code.select(); toast('Selected. Copy it from here'); }
        } } }, 'Copy code')]),
      h('div.panel.stack', [h('h3', { text: 'Restore from a code' }), restore, restoreBtn]),
      h('div.panel.stack', [h('h3', { text: 'Start over' }), eraseBtn]),
      h('div.panel.stack', [h('h3', { text: 'About' }), h('p.muted', { text: C.credit.text }),
        h('a', { href: C.credit.url, target: '_blank', rel: 'noopener', style: { color: 'var(--moon)' }, text: 'Read the original article' }),
        h('button.btn', { on: { click: intro } }, 'Replay the intro')])
    ]));
  }

  const JOURNAL = [
    [2, 'behavior', 'A habit of mine'], [2, 'hiddenGoal', 'What it secretly protects'],
    [6, 'q1', C.questions.q1], [6, 'complaints.0', 'Complaint 1'], [6, 'q3.0', 'What it says I want'], [6, 'complaints.1', 'Complaint 2'], [6, 'q3.1', 'What it says I want'],
    [6, 'complaints.2', 'Complaint 3'], [6, 'q3.2', 'What it says I want'], [6, 'q4', C.questions.q4],
    [7, 'q5', C.questions.q5], [7, 'q6', C.questions.q6], [7, 'q7', C.questions.q7], [7, 'q8', C.questions.q8],
    [8, 'q9', C.questions.q9], [8, 'q10', C.questions.q10], [8, 'q11', C.questions.q11],
    [10, 'q12', C.questions.q12], [10, 'q13', 'I am the type of person who…'], [10, 'q14', C.questions.q14],
    [11, 's1', C.questions.s1], [11, 's2', C.questions.s2], [12, 's3', C.questions.s3], [12, 's4', C.questions.s4],
    [13, 'year', 'This year proves the old pattern is broken by…'], [13, 'month', 'This month must be true…'],
    [13, 'daily.0.text', 'Daily quest 1'], [13, 'daily.1.text', 'Daily quest 2'], [13, 'daily.2.text', 'Daily quest 3'],
    [14, 'constraints.0', 'Rule 1'], [14, 'constraints.1', 'Rule 2'], [14, 'constraints.2', 'Rule 3']
  ];
  function journal() {
    const list = h('div');
    let lastL = 0, any = false;
    JOURNAL.forEach(([n, f, q]) => {
      const a = S.answers['L' + n]; const v = getPath(a, f);
      if (!v || !String(v).trim()) return;
      any = true;
      if (n !== lastL) { lastL = n; list.appendChild(h('h3', { style: { margin: '18px 0 4px' }, text: n + ' · ' + C.levels[n - 1].title })); }
      const ta = h('textarea.utext', { 'aria-label': q });
      ta.value = v;
      ta.addEventListener('input', () => { setPath(a, f, ta.value); persist(); });
      list.appendChild(h('div.journal-item', [h('div.q', { text: q }), ta]));
    });
    const L1 = S.answers.L1;
    if (L1.becoming.length) { any = true; list.appendChild(h('div.journal-item', [h('div.q', { text: 'Habits of the me I’m becoming' }), h('div.chips', L1.becoming.map(t => h('span.chip', { text: t })))])); }
    if (S.tomorrow.checkins.some(c => c.answer)) {
      any = true;
      list.appendChild(h('h3', { style: { margin: '18px 0 4px' }, text: 'Night check-ins' }));
      S.tomorrow.checkins.filter(c => c.answer).slice().reverse().forEach(c => list.appendChild(h('div.journal-item', [h('div.q', { text: c.date + ' · ' + c.prompt }), h('div.utext', { text: c.answer })])));
    }
    if (S.regretReleasedCount) list.appendChild(h('p.muted', { style: { marginTop: '18px' }, text: S.regretReleasedCount + (S.regretReleasedCount === 1 ? ' regret' : ' regrets') + ' released. Not stored anywhere.' }));
    mount(h('div.screen.enter', [
      h('div.top', [h('button.icon-btn', { 'aria-label': 'Back', on: { click: home } }, icon('back')), h('h2', { text: 'Your journal' }), h('span', { style: { width: '44px' } })]),
      any ? h('p.muted', { text: 'Everything you’ve written. Tap any answer to edit it.' }) : h('p.muted', { text: 'Nothing here yet. Your answers will collect here as you walk the trail.' }),
      list]));
  }

  function start() {
    app = document.getElementById('app');
    const r = ST.load(); S = r.state; persistent = r.persistent;
    if (persistent && !ST.save(S)) persistent = false;
    applyTheme();
    if (!persistent) setTimeout(() => toast('Progress won’t be saved in this browser'), 600);
    // ask the browser not to clear our storage (Safari wipes unused sites after 7 days otherwise)
    else if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    const dev = location.hash.match(/^#dev-level-(\d+)$/);
    if (dev) { const n = +dev[1]; S.introSeen = true; return level(n); }
    if (!S.introSeen) return intro();
    if (P.shouldCheckin(S, P.todayStr())) return checkin();
    home();
  }

  return { start, writeCard, toast, validateLevel, home, level, getPath, setPath, get state() { return S; }, _ctxFor: ctxFor };
})();
