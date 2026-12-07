window.FL = window.FL || {};
FL.levels = FL.levels || {};
FL.levels[13] = (function () {
  const h = FL.h;
  const STOPS = [
    { key: 'year', label: 'This year', q: 'One concrete thing that would prove the old pattern is broken.', ph: 'e.g. Submit my first paper' },
    { key: 'month', label: 'This month', q: 'What must be true this month to keep that possible?', ph: 'e.g. A full draft of the methods section' },
    { key: 'daily', label: 'Tomorrow', q: '2–3 small quests the person you’re becoming would do tomorrow.' }
  ];
  const TIMES = ['Morning', 'Afternoon', 'Evening'];

  function lens(el, ctx) {
    const A = ctx.answers; A.daily = A.daily || [];
    const svg = h('svg', { viewBox: '-100 -100 200 200', 'aria-hidden': 'true' });
    const g = h('g');
    [90, 60, 32].forEach((r, i) => g.appendChild(h('circle', { r, fill: 'none', stroke: i === 2 ? 'var(--lantern)' : 'var(--moon)', 'stroke-width': i === 2 ? 3 : 1.5, opacity: i === 2 ? 1 : 0.6 })));
    g.appendChild(h('circle', { r: 6, fill: 'var(--lantern)' }));
    svg.appendChild(g);
    const label = h('div.lenslabel');
    const fig = h('div.fig.lensfig', [svg, label]);
    const range = h('input#l13-zoom.range', { type: 'range', min: 0, max: 2, step: 0.01, value: 0, 'aria-label': 'Zoom from year to tomorrow' });
    const box = h('div.lensbox');
    let stop = -1, reached = 0;
    function write(k) {
      if (k === stop) return; stop = k; box.innerHTML = '';
      const s = STOPS[k];
      box.appendChild(h('div.write', h('label', { for: 'l13-' + s.key, text: s.q })));
      if (s.key !== 'daily') {
        const inp = h('input.field', { id: 'l13-' + s.key, maxlength: 120, placeholder: s.ph });
        inp.value = A[s.key] || '';
        inp.addEventListener('input', () => { A[s.key] = inp.value; ctx.save(); });
        box.appendChild(inp); return;
      }
      const list = h('div.stack');
      const drawQ = () => {
        list.innerHTML = '';
        A.daily.forEach((q, i) => {
          const inp = h('input.field', { id: i ? 'l13-d' + i : 'l13-daily', maxlength: 80, placeholder: 'A small quest' }); inp.value = q.text || '';
          inp.addEventListener('input', () => { q.text = inp.value; ctx.save(); });
          const times = h('div.seg', { role: 'group', 'aria-label': 'When' }, TIMES.map(t => h('button', { 'aria-pressed': String(q.time === t), on: { click: () => { q.time = t; ctx.save(); drawQ(); } } }, t)));
          list.appendChild(h('div.panel.stack', [inp, times]));
        });
        if (A.daily.length < 3) list.appendChild(h('button.btn', { on: { click: () => { A.daily.push({ text: '', time: 'Morning' }); ctx.save(); drawQ(); list.querySelectorAll('input')[A.daily.length - 1].focus(); } } }, '+ Add a quest'));
      };
      if (!A.daily.length) A.daily.push({ text: '', time: 'Morning' });
      drawQ(); box.appendChild(list);
    }
    function apply(v) {
      const sc = 1 + v * 1.4;
      g.setAttribute('transform', 'scale(' + sc + ')');
      const k = Math.min(2, Math.round(v));
      label.textContent = STOPS[k].label;
      if (Math.abs(v - k) < 0.2) { write(k); reached = Math.max(reached, k); if (reached === 2) ctx.done(); }
    }
    range.addEventListener('input', () => { apply(+range.value); zoom.set(1 + (+range.value)); });
    range.addEventListener('change', () => { const k = Math.round(range.value); range.value = k; apply(k); zoom.set(1 + k); });
    const zoom = FL.gest.pinch(fig, {
      onScale(s) { const v = Math.max(0, Math.min(2, s - 1)); range.value = v; apply(v); },
      onEnd(s) { const k = Math.round(Math.max(0, Math.min(2, s - 1))); range.value = k; apply(k); zoom.set(1 + k); }
    });
    el.appendChild(h('p.muted', { style: { margin: 0, fontSize: '14px' }, text: 'Pinch or drag up on the lens to zoom in. The slider works too.' }));
    el.appendChild(fig); el.appendChild(range); el.appendChild(h('div.ticks', STOPS.map(s => h('span', { text: s.label })))); el.appendChild(box);
    apply(0);
    if (A.daily.some(q => q.text)) { reached = 2; ctx.done(); }
  }

  function rings(el, ctx) {
    const P = FL.content.placeholder, A = ctx.answers;
    const q = A.daily.filter(x => x && x.text && x.text.trim()).map(x => x.time + ': ' + x.text.trim());
    el.appendChild(h('div.stack', [
      h('div.lensrow', [h('i', { style: { borderColor: 'var(--moon)' } }), h('div', [h('small', { text: 'This year' }), h('b.utext', { text: P(A.year) })])]),
      h('div.lensrow', [h('i', { style: { borderColor: 'var(--moon)', width: '28px', height: '28px' } }), h('div', [h('small', { text: 'This month' }), h('b.utext', { text: P(A.month) })])]),
      h('div.lensrow', [h('i', { style: { borderColor: 'var(--lantern)', width: '18px', height: '18px' } }), h('div', [h('small', { text: 'Tomorrow' }), h('b.utext', { text: q.length ? q.join(' · ') : 'not written yet' })])])
    ]));
  }

  return {
    gesture: 'pinch-zoom',
    cards: [
      { type: 'read', kicker: 'Stop 13', text: 'A goal isn’t a finish line. It’s a lens: it changes what you notice. Three lenses, all pointing the same way.' },
      { type: 'interact', render: lens },
      { type: 'payoff', text: 'Year, month, tomorrow. Point them the same way.', small: true, render: rings }
    ]
  };
})();
