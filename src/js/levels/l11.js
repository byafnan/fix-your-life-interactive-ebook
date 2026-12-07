window.FL = window.FL || {};
FL.levels = FL.levels || {};

/* boss drawing, shared by L11, L14 and the wallpaper. Shapes are SVG path strings on a 100x100 box. */
FL.boss = (function () {
  const SHAPES = [
    { name: 'Blob', d: 'M50 8C76 8 92 30 92 56c0 24-14 38-42 38S8 80 8 56C8 30 24 8 50 8z' },
    { name: 'Spiky', d: 'M50 4l10 16 18-8-2 20 18 6-14 14 12 16-20 2 2 20-18-10-6 18-6-18-18 10 2-20-20-2 12-16L6 38l18-6-2-20 18 8z' },
    { name: 'Ghost', d: 'M50 6c22 0 36 18 36 40v48l-12-8-12 8-12-8-12 8-12-8-12 8V46C14 24 28 6 50 6z' },
    { name: 'Block', d: 'M16 14h68a6 6 0 016 6v66a6 6 0 01-6 6H16a6 6 0 01-6-6V20a6 6 0 016-6z' }
  ];
  const EYES = ['Two dots', 'One big eye', 'Sleepy', 'Grumpy'];
  const COLORS = ['#c96b8a', '#6a8fd1', '#d3a94a', '#5fae8c', '#9a8fb0'];
  const norm = b => ({ shape: (b && b.shape) | 0, eyes: (b && b.eyes) | 0, color: (b && b.color) | 0 });

  function eyeOps(e) { // returns list of drawing ops in 100-box
    if (e === 1) return [['c', 50, 46, 14, '#fff'], ['c', 52, 48, 6, '#111']];
    if (e === 2) return [['l', 30, 46, 44, 46], ['l', 56, 46, 70, 46]];
    if (e === 3) return [['l', 28, 38, 44, 44], ['l', 72, 38, 56, 44], ['c', 38, 50, 5, '#111'], ['c', 62, 50, 5, '#111']];
    return [['c', 38, 46, 7, '#fff'], ['c', 62, 46, 7, '#fff'], ['c', 39, 47, 3.5, '#111'], ['c', 63, 47, 3.5, '#111']];
  }

  function svg(b, size) {
    const h = FL.h, n = norm(b);
    const s = h('svg', { viewBox: '0 0 100 100', width: size, height: size, role: 'img', 'aria-label': 'Your boss: ' + (b && b.name || 'unnamed') });
    s.appendChild(h('path', { d: SHAPES[n.shape].d, fill: COLORS[n.color] }));
    eyeOps(n.eyes).forEach(o => s.appendChild(o[0] === 'c'
      ? h('circle', { cx: o[1], cy: o[2], r: o[3], fill: o[4] })
      : h('line', { x1: o[1], y1: o[2], x2: o[3], y2: o[4], stroke: '#111', 'stroke-width': 4, 'stroke-linecap': 'round' })));
    s.appendChild(h('path', { d: 'M38 70q12 -8 24 0', fill: 'none', stroke: '#111', 'stroke-width': 3.5, 'stroke-linecap': 'round' }));
    return s;
  }

  function draw(c, b, cx, cy, size) {
    const n = norm(b), k = size / 100;
    c.save(); c.translate(cx - size / 2, cy - size / 2); c.scale(k, k);
    c.fillStyle = COLORS[n.color]; c.fill(new Path2D(SHAPES[n.shape].d));
    eyeOps(n.eyes).forEach(o => {
      if (o[0] === 'c') { c.fillStyle = o[4]; c.beginPath(); c.arc(o[1], o[2], o[3], 0, 7); c.fill(); }
      else { c.strokeStyle = '#111'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(o[1], o[2]); c.lineTo(o[3], o[4]); c.stroke(); }
    });
    c.strokeStyle = '#111'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(38, 70); c.quadraticCurveTo(50, 62, 62, 70); c.stroke();
    c.restore();
  }
  return { SHAPES, EYES, COLORS, svg, draw };
})();

FL.levels[11] = (function () {
  const h = FL.h;

  function editor(el, ctx) {
    const A = ctx.answers; A.boss = A.boss || { name: '', shape: 0, eyes: 0, color: 0 };
    const B = A.boss;
    if (!B.name) B.name = (A.s2 || '').trim().split(/\s+/).slice(0, 3).join(' ');
    const stage = h('div.bossstage');
    const name = h('input#l11-name.field', { maxlength: 30, placeholder: 'Give it a name, like "Mr. Someday"', 'aria-label': 'Boss name' });
    name.value = B.name || '';
    const redraw = () => { stage.innerHTML = ''; const s = FL.boss.svg(B, 150); s.classList.add('bob'); stage.appendChild(s); ctx.save(); };
    name.addEventListener('input', () => { B.name = name.value; redraw(); });
    const seg = (label, items, key, swatch) => h('div.stack', { style: { gap: '6px' } }, [h('div.muted', { style: { fontSize: '14px' }, text: label }),
      h('div.chips', items.map((it, i) => {
        const b = h('button.chip', { 'aria-pressed': String(B[key] === i), 'aria-label': label + ': ' + (swatch ? 'colour ' + (i + 1) : it) },
          swatch ? h('span.sw', { style: { background: it } }) : it);
        b.addEventListener('click', () => { B[key] = i; [...b.parentNode.children].forEach((x, k) => x.setAttribute('aria-pressed', String(k === i))); redraw(); ctx.done(); });
        return b;
      }))]);
    el.appendChild(stage); el.appendChild(name);
    el.appendChild(seg('Shape', FL.boss.SHAPES.map(s => s.name), 'shape'));
    el.appendChild(seg('Eyes', FL.boss.EYES, 'eyes'));
    el.appendChild(seg('Colour', FL.boss.COLORS, 'color', true));
    redraw(); ctx.done();
  }

  function reveal(el, ctx) {
    const B = ctx.answers.boss || {};
    const s = FL.boss.svg(B, 170); s.classList.add('bob');
    el.appendChild(h('div.bossstage', s));
    el.appendChild(h('div.text', { text: 'Meet ' + FL.content.placeholder(B.name, 'your boss') + '.' }));
    el.appendChild(h('p.muted.utext', { text: 'It shows up as: ' + FL.content.placeholder(ctx.answers.s2, 'a pattern you’ll name later') }));
  }

  return {
    gesture: 'boss-builder',
    cards: [
      { type: 'read', kicker: 'Stop 11 · Act 3 begins', text: 'Time to build. First, what has really kept you stuck? Not your boss, not the economy. Something inside.' },
      FL.shell.writeCard({ prompt: FL.content.questions.s1, field: 's1', max: 240 }),
      { type: 'read', text: 'Now name the enemy as a pattern. For example: "waiting until I feel ready", or "needing it to be perfect".' },
      FL.shell.writeCard({ prompt: FL.content.questions.s2, field: 's2', max: 120, short: true, placeholder: 'e.g. waiting until I feel ready' }),
      { type: 'interact', text: 'Give it a face. Silly is good. It makes it smaller.', small: true, render: editor },
      { type: 'payoff', render: reveal }
    ]
  };
})();
