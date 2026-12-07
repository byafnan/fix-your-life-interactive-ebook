window.FL = window.FL || {};
FL.levels = FL.levels || {};
FL.levels[8] = (function () {
  const h = FL.h;
  const PIECES = [
    { field: 'q9', name: 'Helmet', label: 'Who I’d stop being', d: 'M128 38c0-22 14-34 32-34s32 12 32 34v14h-64z' },
    { field: 'q10', name: 'Breastplate', label: 'My most embarrassing reason', d: 'M126 84h68l-6 62h-56z' },
    { field: 'q11', name: 'Shield', label: 'What I’m protecting', d: 'M206 96h44v36c0 22-22 34-22 34s-22-12-22-34z' }
  ];

  function figure(glow) {
    const svg = h('svg', { viewBox: '0 0 320 260', role: 'img', 'aria-label': 'A figure wearing armor' });
    const halo = h('circle', { cx: 160, cy: 120, r: 110, fill: 'var(--lantern)', opacity: (glow * 0.09).toFixed(2) });
    svg.appendChild(halo);
    svg.appendChild(h('circle', { cx: 160, cy: 44, r: 24, fill: 'var(--ink)', opacity: '.85' }));
    svg.appendChild(h('path', { d: 'M120 250c0-90 16-170 40-170s40 80 40 170z', fill: 'var(--ink)', opacity: '.85' }));
    return { svg, halo };
  }

  function armor(el, ctx) {
    const A = ctx.answers, Q = FL.content.questions;
    A.removed = A.removed || [];
    const { svg, halo } = figure(A.removed.length);
    const box = h('div.armorwrite');
    const status = h('p.muted', { style: { margin: 0, fontSize: '14px' } });
    const parts = PIECES.map((p, i) => {
      const g = h('g.piece', { tabindex: 0, role: 'button', 'aria-label': p.name + ': ' + p.label + '. Tap to unbuckle.' },
        [h('path', { d: p.d, fill: 'var(--fog)', stroke: 'var(--line)', 'stroke-width': 3 })]);
      if (A.removed.includes(i)) g.style.display = 'none';
      const open = () => {
        if (A.removed.includes(i)) return;
        parts.forEach(q => q.classList.remove('sel')); g.classList.add('sel');
        box.innerHTML = '';
        const ta = h('textarea', { id: 'l8-' + p.field, maxlength: 280, placeholder: 'A few honest words…' });
        ta.value = A[p.field] || '';
        ta.addEventListener('input', () => { A[p.field] = ta.value; ctx.save(); go.textContent = ta.value.trim() ? 'Unbuckle it' : 'Skip and unbuckle'; });
        const go = h('button.btn.primary', { style: { width: '100%' } }, ta.value.trim() ? 'Unbuckle it' : 'Skip and unbuckle');
        go.addEventListener('click', () => drop(i, g));
        box.appendChild(h('div.write.stack', [h('label', { for: ta.id, text: p.label + ': ' + Q[p.field] }), ta, go]));
        ta.focus({ preventScroll: true });
      };
      g.addEventListener('click', open);
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
      svg.appendChild(g);
      return g;
    });
    function drop(i, g) {
      A.removed.push(i); ctx.save(); ctx.xp(3, 'L8.piece.' + i);
      box.innerHTML = '';
      const anim = g.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: 'translate(' + (i - 1) * 30 + 'px,220px) rotate(' + (i % 2 ? -40 : 35) + 'deg)', opacity: 0 }],
        { duration: ctx.reduced ? 200 : 520, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' });
      anim.onfinish = () => { g.style.display = 'none'; };
      halo.setAttribute('opacity', (A.removed.length * 0.09).toFixed(2));
      upd();
    }
    const upd = () => {
      const n = A.removed.length;
      status.textContent = n === 3 ? 'All armor off. Lighter already.' : 'Tap a piece of armor. ' + (3 - n) + ' left.';
      if (n === 3) ctx.done();
    };
    el.appendChild(h('div.fig.armorfig', svg)); el.appendChild(status); el.appendChild(box);
    upd();
  }

  function lighter(el, ctx) {
    const { svg } = figure(4);
    el.appendChild(h('div.fig.armorfig.free', svg));
  }

  return {
    gesture: 'tap-unbuckle',
    cards: [
      { type: 'read', kicker: 'Stop 8', text: 'Change can cost an identity, a group, a story you tell. Your armor holds those. Let’s take it off, one piece at a time.' },
      { type: 'interact', render: armor },
      { type: 'payoff', text: 'Look how much lighter. The armor did its job once. You don’t need all of it now.', render: lighter }
    ]
  };
})();
