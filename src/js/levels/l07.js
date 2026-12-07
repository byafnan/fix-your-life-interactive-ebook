window.FL = window.FL || {};
FL.levels = FL.levels || {};
FL.levels[7] = (function () {
  const h = FL.h;
  const STOPS = [
    { label: 'Now', field: null, note: 'This is today. Drag to look ahead.' },
    { label: '5 years', field: 'q5' },
    { label: '10 years', field: 'q6' },
    { label: 'The end', field: 'q7' }
  ];

  function scene() {
    const svg = h('svg', { viewBox: '0 0 340 220', 'aria-hidden': 'true', preserveAspectRatio: 'xMidYMid slice' });
    const sky = h('rect', { x: 210, y: 30, width: 100, height: 110, rx: 6, fill: 'var(--moon)' });
    svg.appendChild(h('rect', { x: 0, y: 0, width: 340, height: 220, fill: 'var(--surface)' }));
    svg.appendChild(sky);
    svg.appendChild(h('path', { d: 'M260 30v110M210 85h100', stroke: 'var(--surface)', 'stroke-width': 5 }));
    svg.appendChild(h('rect', { x: 20, y: 150, width: 300, height: 10, rx: 3, fill: 'var(--line)' }));
    svg.appendChild(h('rect', { x: 40, y: 160, width: 8, height: 60, fill: 'var(--line)' }));
    svg.appendChild(h('rect', { x: 290, y: 160, width: 8, height: 60, fill: 'var(--line)' }));
    svg.appendChild(h('rect', { x: 70, y: 118, width: 60, height: 34, rx: 3, fill: 'var(--surface-2)', stroke: 'var(--line)' }));
    const fig = h('g.person', [h('circle', { cx: 160, cy: 96, r: 13, fill: 'var(--muted)' }), h('path', { d: 'M146 150c0-26 6-40 14-40s14 14 14 40z', fill: 'var(--muted)' })]);
    svg.appendChild(fig);
    const fog = h('rect', { x: 0, y: 0, width: 340, height: 220, fill: 'var(--bg)', opacity: 0 });
    svg.appendChild(fog);
    return { svg, sky, fig, fog };
  }

  function scrub(el, ctx) {
    const A = ctx.answers, Q = FL.content.questions;
    const { svg, sky, fig, fog } = scene();
    const range = h('input#l7-range.range', { type: 'range', min: 0, max: 300, step: 1, value: 0, 'aria-label': 'Years ahead', 'aria-valuetext': 'Now' });
    const ticks = h('div.ticks', STOPS.map(s => h('span', { text: s.label })));
    const box = h('div.scrubwrite');
    let reached = 0, stop = -1;
    const write = k => {
      if (k === stop) return; stop = k; box.innerHTML = '';
      const s = STOPS[k];
      if (!s.field) { box.appendChild(h('p.muted', { text: s.note })); return; }
      const ta = h('textarea', { id: 'l7-' + s.field, maxlength: 400, placeholder: 'Be honest. Nobody else reads this.' });
      ta.value = A[s.field] || '';
      ta.addEventListener('input', () => { A[s.field] = ta.value; ctx.save(); });
      box.appendChild(h('div.write', [h('label', { for: ta.id, text: Q[s.field] }), ta]));
    };
    const apply = v => {
      const t = v / 300;
      fog.setAttribute('opacity', (t * 0.62).toFixed(3));
      sky.setAttribute('opacity', (1 - t * 0.8).toFixed(3));
      fig.setAttribute('transform', 'translate(0 ' + (t * 14) + ') rotate(' + (t * 14) + ' 160 150)');
      const k = Math.round(v / 100);
      range.setAttribute('aria-valuetext', STOPS[k].label);
      [...ticks.children].forEach((s, i) => s.classList.toggle('on', i === k));
      if (Math.abs(v - k * 100) < 18) { write(k); reached = Math.max(reached, k); if (reached === 3) ctx.done(); }
    };
    range.addEventListener('input', () => apply(+range.value));
    range.addEventListener('change', () => { const k = Math.round(range.value / 100); range.value = k * 100; apply(k * 100); });
    el.appendChild(h('div.fig.scene', svg)); el.appendChild(range); el.appendChild(ticks); el.appendChild(box);
    apply(0);
    if (A.q7 || A.q6 || A.q5) { reached = 3; ctx.done(); }
  }

  function who(el, ctx) {
    const A = ctx.answers;
    const ta = h('textarea#l7-q8', { maxlength: 240, placeholder: 'Someone I know, or a type of person…' });
    ta.value = A.q8 || '';
    const sil = h('svg.sil', { viewBox: '0 0 120 140', 'aria-hidden': 'true' }, [h('circle', { cx: 60, cy: 40, r: 24, fill: 'var(--fog)' }), h('path', { d: 'M18 140c0-44 18-70 42-70s42 26 42 70z', fill: 'var(--fog)' })]);
    ta.addEventListener('input', () => { A.q8 = ta.value; ctx.save(); sil.classList.toggle('named', !!ta.value.trim()); });
    sil.classList.toggle('named', !!(A.q8 || '').trim());
    el.appendChild(sil);
    el.appendChild(h('div.write', [h('label', { for: 'l7-q8', text: FL.content.questions.q8 }), ta]));
    ctx.done();
  }

  function breathe(el, ctx) {
    const c = h('div.breath', { 'aria-hidden': 'true' }, h('i'));
    el.appendChild(c);
    el.appendChild(h('p.muted', { text: 'Breathe in as it grows, out as it shrinks. Three times.' }));
  }

  return {
    gesture: 'timeline-scrub',
    cards: [
      { type: 'read', kicker: 'Stop 7', text: 'This one is heavy on purpose. Look honestly down the road you’re on. Then we’ll put it down and use it as fuel.' },
      { type: 'interact', text: 'Drag the slider into the future. Stop at each mark.', small: true, render: scrub },
      { type: 'read', text: 'Someone you know may already be living that future. Not to judge them. Just to see it clearly.' },
      { type: 'interact', render: who },
      { type: 'payoff', text: 'That was the hard part. You don’t have to carry it. It’s fuel now.', render: breathe }
    ]
  };
})();
