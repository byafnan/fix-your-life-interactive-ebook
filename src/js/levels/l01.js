window.FL = window.FL || {};
FL.levels = FL.levels || {};
FL.levels[1] = (function () {
  const h = FL.h;
  const STARTERS = ['Phone in bed', 'Read papers before email', 'Scroll before sleep', 'Write 200 words a day',
    'Replay old mistakes', 'Walk after dinner', 'Skip lunch, then crash', 'Ask one curious question a day'];

  function sorter(el, ctx) {
    const A = ctx.answers;
    A.now = A.now || []; A.becoming = A.becoming || [];
    const extra = [];
    const pool = () => STARTERS.concat(extra).filter(t => !A.now.includes(t) && !A.becoming.includes(t));
    const zoneNow = h('div.zone.now', { 'data-zone': 'now' }, [h('div.zone-title', { text: 'Me now' }), h('div.chips')]);
    const zoneBec = h('div.zone.becoming', { 'data-zone': 'becoming' }, [h('div.zone-title', { text: 'Me I’m becoming' }), h('div.chips')]);
    const tray = h('div.chips.tray');
    const add = h('input#l1-add.field', { placeholder: 'Add your own habit', maxlength: 40, 'aria-label': 'Add your own habit' });
    const addBtn = h('button.btn', { on: { click: () => { const v = add.value.trim(); if (v && !STARTERS.concat(extra).includes(v)) { extra.push(v); add.value = ''; draw(); } } } }, 'Add');
    add.addEventListener('keydown', e => { if (e.key === 'Enter') addBtn.click(); });
    const status = h('p.muted', { style: { margin: 0, fontSize: '14px' } });

    function place(t, where) {
      A.now = A.now.filter(x => x !== t); A.becoming = A.becoming.filter(x => x !== t);
      if (where === 'now') A.now.push(t); if (where === 'becoming') A.becoming.push(t);
      ctx.save(); draw();
    }
    function chip(t, where) {
      const c = h('button.chip.drag', { 'aria-label': t + (where ? ', in ' + (where === 'now' ? 'Me now' : 'Me I’m becoming') : '') + '. Tap to move.' }, t);
      let moved = false;
      FL.gest.drag(c, {
        onStart() { moved = false; c.classList.add('lift'); },
        onMove(x, y, dx, dy) { if (Math.abs(dx) + Math.abs(dy) > 6) moved = true; c.style.transform = 'translate(' + dx + 'px,' + dy + 'px) rotate(' + Math.max(-6, Math.min(6, dx / 20)) + 'deg)'; },
        onEnd(x, y) {
          c.classList.remove('lift'); c.style.transform = '';
          if (!moved) { place(t, where === null ? 'now' : where === 'now' ? 'becoming' : null); return; }
          if (FL.gest.hitZone(x, y, zoneNow)) place(t, 'now');
          else if (FL.gest.hitZone(x, y, zoneBec)) place(t, 'becoming');
          else if (FL.gest.hitZone(x, y, tray)) place(t, null);
        }
      });
      c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); place(t, where === null ? 'now' : where === 'now' ? 'becoming' : null); } });
      return c;
    }
    function draw() {
      tray.innerHTML = ''; pool().forEach(t => tray.appendChild(chip(t, null)));
      if (!pool().length) tray.appendChild(h('span.muted', { text: 'All sorted. Drag one back here to undo.' }));
      zoneNow.lastChild.innerHTML = ''; A.now.forEach(t => zoneNow.lastChild.appendChild(chip(t, 'now')));
      zoneBec.lastChild.innerHTML = ''; A.becoming.forEach(t => zoneBec.lastChild.appendChild(chip(t, 'becoming')));
      const placed = A.now.length + A.becoming.length;
      status.textContent = placed >= 4 ? 'Nice. Sort more, or tap Next.' : 'Sort at least ' + (4 - placed) + ' more.';
      if (placed >= 4) ctx.done();
    }
    el.appendChild(h('div.sorter', [h('div.zones', [zoneNow, zoneBec]), tray, h('div.row', { style: { flexWrap: 'nowrap' } }, [add, addBtn]), status]));
    draw();
  }

  function gap(el, ctx) {
    const A = ctx.answers, n = A.now.length, b = A.becoming.length, max = Math.max(1, n, b);
    const bar = (label, count, cls) => h('div.gap-row', [h('div.gap-label', { text: label }), h('div.gap-track', h('i.' + cls, { style: { width: (count / max * 100) + '%' } })), h('b', { text: String(count) })]);
    el.appendChild(h('div.panel.gap', [bar('Me now', n, 'fogbar'), bar('Me I’m becoming', b, 'lanternbar'),
      h('div.chips', { style: { marginTop: '12px' } }, A.becoming.slice(0, 6).map(t => h('span.chip.glow', { text: t })))]));
  }

  function pick(el, ctx) {
    const A = ctx.answers;
    const opts = A.becoming.length ? A.becoming : ['Read papers before email', 'Write 200 words a day', 'Walk after dinner'];
    const row = h('div.chips');
    const draw = () => { row.innerHTML = ''; opts.forEach(t => row.appendChild(h('button.chip', { 'aria-pressed': String(A.tryTomorrow === t), on: { click: () => { A.tryTomorrow = t; ctx.save(); draw(); ctx.done(); } } }, t))); };
    draw(); el.appendChild(row);
    if (A.tryTomorrow) ctx.done();
  }

  return {
    gesture: 'drag-sort',
    cards: [
      { type: 'read', kicker: 'Stop 1', text: 'Results come from who you are. A runner doesn’t force morning runs. They just fit who she believes she is.' },
      { type: 'interact', text: 'Drag your habits to where they belong.', small: true, render: sorter },
      { type: 'payoff', kicker: 'Your gap', text: 'That gap is the whole game.', render: gap },
      { type: 'read', text: 'Live like the future you before the results arrive. If you plan to relax "once you’re done", you’ll drift straight back.' },
      { type: 'interact', text: 'Pick one habit of the person you’re becoming to try tomorrow.', small: true, render: pick }
    ]
  };
})();
