window.FL = window.FL || {};
FL.levels = FL.levels || {};
FL.levels[3] = (function () {
  const h = FL.h;
  const CX = 170, CY = 170, R = 128, N = 9, WEAK = 6; // weak arc: node 6 ("defend who you are", step 7) -> node 7
  const ang = i => -Math.PI / 2 + i / N * Math.PI * 2;
  const pt = (a, r) => [CX + Math.cos(a) * (r || R), CY + Math.sin(a) * (r || R)];
  const arcPath = (a0, a1) => { const [x0, y0] = pt(a0), [x1, y1] = pt(a1); return 'M' + x0 + ' ' + y0 + ' A' + R + ' ' + R + ' 0 0 1 ' + x1 + ' ' + y1; };

  function loopGame(el, ctx) {
    const loop = FL.content.loop;
    const svg = h('svg', { viewBox: '0 0 340 340', role: 'img', 'aria-label': 'A loop of nine steps with a light travelling around it' });
    svg.appendChild(h('circle', { cx: CX, cy: CY, r: R, fill: 'none', stroke: 'var(--line)', 'stroke-width': 10 }));
    const weak = h('path.weak', { d: arcPath(ang(WEAK), ang(WEAK + 1)), fill: 'none', stroke: 'var(--lantern)', 'stroke-width': 10, 'stroke-linecap': 'round', opacity: '.35' });
    svg.appendChild(weak);
    const nodes = loop.map((t, i) => { const [x, y] = pt(ang(i)); const g = h('g', [h('circle', { cx: x, cy: y, r: 15, fill: 'var(--surface-2)', stroke: 'var(--line)', 'stroke-width': 2 }), h('text', { x, y: y + 5, 'text-anchor': 'middle', 'font-size': 13, fill: 'var(--muted)', 'font-weight': 600 }, String(i + 1))]); svg.appendChild(g); return g; });
    const dot = h('circle', { r: 11, fill: 'var(--lantern)' });
    const glow = h('circle', { r: 22, fill: 'var(--lantern)', opacity: '.25' });
    svg.appendChild(glow); svg.appendChild(dot);
    const label = h('text', { x: CX, y: CY - 6, 'text-anchor': 'middle', 'font-size': 17, fill: 'var(--ink)', 'font-family': 'Fraunces, serif' });
    const sub = h('text', { x: CX, y: CY + 20, 'text-anchor': 'middle', 'font-size': 13, fill: 'var(--muted)' });
    svg.appendChild(label); svg.appendChild(sub);
    const fig = h('div.fig.loopfig', svg);
    const hint = h('p.muted', { style: { minHeight: '3em', margin: 0 }, text: 'Tap the ring when the light reaches step 7: defending who you are.' });
    const tapBtn = h('button.btn.primary', { style: { width: '100%' } }, 'Break it now');
    el.appendChild(fig); el.appendChild(tapBtn); el.appendChild(hint);

    let t = 0, misses = 0, broken = false, stop = null, curIdx = 0;
    const lapMs = 6000;
    const setLabel = i => { if (curIdx === i && label.textContent) return; curIdx = i; label.textContent = loop[i]; sub.textContent = 'Step ' + (i + 1) + ' of 9'; nodes.forEach((g, k) => g.firstChild.setAttribute('stroke', k === i ? 'var(--lantern)' : 'var(--line)')); };
    const place = a => { const [x, y] = pt(a); dot.setAttribute('cx', x); dot.setAttribute('cy', y); glow.setAttribute('cx', x); glow.setAttribute('cy', y); };
    const posFrac = () => (t % lapMs) / lapMs;
    function frame() { const f = posFrac(); place(-Math.PI / 2 + f * Math.PI * 2); setLabel(Math.floor(f * N) % N); }
    if (ctx.reduced) { t = (WEAK + 0.5) / N * lapMs; frame(); hint.textContent = 'Tap the glowing stretch after step 7, where you defend who you are.'; }
    else stop = FL.anim(dt => { t += dt; frame(); });

    function shatter() {
      broken = true; stop && stop(); tapBtn.disabled = true;
      weak.setAttribute('opacity', '0');
      const a0 = ang(WEAK), a1 = ang(WEAK + 1);
      for (let k = 0; k < 8; k++) {
        const a = a0 + (a1 - a0) * (k + 0.5) / 8, [x, y] = pt(a);
        const frag = h('rect', { x: x - 6, y: y - 4, width: 12, height: 8, rx: 2, fill: 'var(--lantern)' });
        svg.appendChild(frag);
        const dx = Math.cos(a) * (40 + k * 6), dy = Math.sin(a) * (40 + k * 6);
        frag.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(' + (k * 47) + 'deg)', opacity: 0 }], { duration: ctx.reduced ? 200 : 650, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'forwards', transformBox: 'fill-box' });
      }
      label.textContent = 'Loop broken'; sub.textContent = 'You caught the defense.';
      hint.textContent = 'That’s the spot. When you feel the urge to protect who you’ve been, pause there.';
      ctx.xp(10, 'L3.break'); ctx.done();
    }
    function attempt(onArc) {
      if (broken) return;
      const f = posFrac() * N;
      if (onArc || (f >= WEAK && f < WEAK + 1)) return shatter();
      misses++;
      hint.textContent = misses >= 3 ? 'Look for the glowing stretch, right after it becomes "who I am".' : 'Not quite. Look for where you protect who you think you are.';
      if (misses >= 3) { weak.setAttribute('opacity', '1'); weak.classList.add('pulse'); }
    }
    weak.style.cursor = 'pointer';
    weak.addEventListener('click', e => { e.stopPropagation(); attempt(true); });
    fig.addEventListener('click', () => attempt(false));
    tapBtn.addEventListener('click', () => attempt(ctx.reduced));
  }

  return {
    gesture: 'tap-timing',
    cards: [
      { type: 'read', kicker: 'Stop 3', text: 'Here’s how a habit hardens into "who I am". It runs in a loop, and the loop protects itself.' },
      { type: 'interact', render: loopGame },
      { type: 'payoff', text: 'The loop breaks where you defend it. Feeling attacked when someone questions who you are? That’s the crack.' },
      FL.shell.writeCard({ prompt: 'Which version of yourself do you defend the most?', field: 'defended', short: true, max: 80, placeholder: 'e.g. "the one who always has it together"' })
    ]
  };
})();
