window.FL = window.FL || {};
FL.levels = FL.levels || {};
FL.levels[4] = (function () {
  const h = FL.h;
  const W = 340, H = 300, STEP_W = 32, STEP_H = 28, X0 = 26, Y0 = 280;
  const stepXY = i => [X0 + i * STEP_W, Y0 - (i + 1) * STEP_H];

  function stairs(highlightFn) {
    const svg = h('svg', { viewBox: '0 0 ' + W + ' ' + H, 'aria-hidden': 'true' });
    for (let i = 0; i < 9; i++) {
      const [x, y] = stepXY(i);
      svg.appendChild(h('rect', { x, y, width: STEP_W + 2, height: Y0 - y, fill: 'var(--surface-2)', 'data-i': i }));
      svg.appendChild(h('rect.tread', { x, y, width: STEP_W + 2, height: 5, rx: 2, fill: highlightFn ? highlightFn(i) : 'var(--line)', 'data-i': i }));
    }
    const me = h('g.me', [h('circle', { r: 12, cy: -26, fill: 'var(--lantern)' }), h('rect', { x: -9, y: -16, width: 18, height: 16, rx: 6, fill: 'var(--lantern)' })]);
    svg.appendChild(me);
    return { svg, me };
  }

  function climb(el, ctx) {
    const S = FL.content.stages;
    const { svg, me } = stairs();
    const fig = h('div.fig.stairfig', svg);
    const name = h('h3', { 'aria-live': 'polite' }); const line = h('p.muted', { style: { margin: 0, minHeight: '3em' } });
    const btn = h('button.btn.primary', { style: { width: '100%' } }, 'Climb one step');
    let i = 0;
    const show = () => {
      const [x, y] = stepXY(i);
      me.style.transition = ctx.reduced ? 'none' : 'transform .45s cubic-bezier(.2,.7,.2,1)';
      me.style.transform = 'translate(' + (x + STEP_W / 2) + 'px,' + y + 'px)';
      name.textContent = (i + 1) + '. ' + S[i].name; line.textContent = S[i].line;
      [...svg.querySelectorAll('.tread')].forEach((t, k) => t.setAttribute('fill', k <= i ? 'var(--lantern)' : 'var(--line)'));
      if (i === 8) { btn.textContent = 'You reached the top'; btn.disabled = true; ctx.done(); }
    };
    const up = () => { if (i < 8) { i++; show(); } };
    btn.addEventListener('click', up);
    FL.gest.drag(fig, { onEnd(x, y, dx, dy) { if (dy < -30 && Math.abs(dy) > Math.abs(dx)) up(); } });
    el.appendChild(h('p.muted', { style: { margin: 0 }, text: 'Swipe up on the stairs to climb.' }));
    el.appendChild(fig); el.appendChild(name); el.appendChild(line); el.appendChild(btn);
    show();
  }

  function pick(el, ctx) {
    const S = FL.content.stages, A = ctx.answers;
    const list = h('div.stage-list');
    const draw = () => {
      list.innerHTML = '';
      S.forEach((s, i) => list.appendChild(h('button.stage', { 'aria-pressed': String(A.stage === i + 1), on: { click: () => { A.stage = i + 1; ctx.save(); draw(); ctx.done(); } } },
        [h('b', { text: (i + 1) + '. ' + s.name }), h('span', { text: s.line })])));
    };
    draw(); el.appendChild(list);
    if (A.stage) ctx.done();
  }

  function next(el, ctx) {
    const S = FL.content.stages, st = ctx.answers.stage || 0;
    const { svg, me } = stairs(i => (i < st ? 'var(--lantern)' : i === st ? 'var(--moon)' : 'var(--line)'));
    const [x, y] = stepXY(Math.max(0, st - 1)); me.setAttribute('transform', 'translate(' + (x + STEP_W / 2) + ',' + y + ')');
    el.appendChild(h('div.fig.stairfig', svg));
    el.appendChild(h('div.text', { text: st === 9 ? 'At the top, the point is to keep walking, gently.' : st ? 'Your next step up: ' + S[st].name + '.' : 'Pick a step any time. There’s no wrong one.' }));
    if (st && st < 9) el.appendChild(h('p.muted', { text: S[st].line }));
  }

  return {
    gesture: 'swipe-climb',
    cards: [
      { type: 'read', kicker: 'Stop 4', text: 'Minds grow in stages. Each one sees a bigger picture than the last. None of them is bad. They’re just steps.' },
      { type: 'interact', render: climb },
      { type: 'read', text: 'Which step sounds most like you lately? Most people reading something like this are somewhere in the middle.' },
      { type: 'interact', render: pick },
      { type: 'payoff', render: next }
    ]
  };
})();
