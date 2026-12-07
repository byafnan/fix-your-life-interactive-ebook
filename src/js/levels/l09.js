window.FL = window.FL || {};
FL.levels = FL.levels || {};
FL.levels[9] = (function () {
  const h = FL.h;
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || '#fff';

  /* pure: the regret text is deliberately ignored, only a count is kept */
  function _release(state) {
    const s = JSON.parse(JSON.stringify(state));
    s.regretReleasedCount = (s.regretReleasedCount || 0) + 1;
    return s;
  }

  function release(el, ctx) {
    const inp = h('input#l9-r.field', { maxlength: 60, placeholder: 'A regret, or one word for it', autocomplete: 'off' });
    const holdBtn = h('button.btn', {}, 'Hold it');
    const cv = h('canvas', { 'aria-hidden': 'true' });
    const lantern = h('div.lantern', { hidden: true, tabindex: 0, role: 'button', 'aria-label': 'Lantern. Flick up, or press Enter, to let it go.' }, [h('i'), h('span.utext')]);
    const fig = h('div.fig.sky', [cv, lantern]);
    const hint = h('p.muted', { style: { margin: 0, minHeight: '1.6em' }, text: 'Write it, tap "Hold it", then flick the lantern up into the sky.' });
    el.appendChild(h('div.row', { style: { flexWrap: 'nowrap' } }, [inp, holdBtn]));
    el.appendChild(fig); el.appendChild(hint);
    let Wd = 0, Hd = 0, dpr = 1, parts = [], running = null, released = 0;
    const c2 = cv.getContext('2d');
    const size = () => { const r = fig.getBoundingClientRect(); Wd = r.width; Hd = r.height; dpr = Math.min(2, devicePixelRatio || 1); cv.width = Wd * dpr; cv.height = Hd * dpr; };
    size();
    const stars = Array.from({ length: 40 }, (_, i) => ({ x: (i * 97) % 1000 / 1000, y: (i * 61) % 1000 / 1000 * 0.7, r: (i % 3) * 0.6 + 0.6 }));
    const lan = css('--lantern'), ink = css('--ink');
    function paint() {
      const c = c2; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, Wd, Hd);
      c.fillStyle = ink; stars.forEach(s => { c.globalAlpha = 0.35; c.beginPath(); c.arc(s.x * Wd, s.y * Hd, s.r, 0, 7); c.fill(); });
      c.fillStyle = lan;
      parts.forEach(p => { c.globalAlpha = Math.max(0, p.life); c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill(); });
      c.globalAlpha = 1;
    }
    paint();
    function burst(x, y) {
      for (let i = 0; i < 60; i++) { const a = Math.random() * 7, v = 0.02 + Math.random() * 0.09; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.05, r: 1 + Math.random() * 2.4, life: 1 }); }
      if (!running) running = FL.anim(dt => {
        parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt / 1500; });
        parts = parts.filter(p => p.life > 0); paint();
        if (!parts.length) { running = null; return false; }
      });
    }
    function show() {
      const t = inp.value.trim(); if (!t) { inp.focus(); hint.textContent = 'Write a few words first, even just one.'; return; }
      lantern.lastChild.textContent = t; lantern.hidden = false; lantern.style.transform = ''; lantern.style.opacity = 1;
      inp.value = ''; hint.textContent = 'Now flick it up. Let it go.';
    }
    function letGo() {
      if (lantern.hidden) return;
      const r = lantern.getBoundingClientRect(), fr = fig.getBoundingClientRect();
      const x = r.left - fr.left + r.width / 2, y = r.top - fr.top;
      const dur = ctx.reduced ? 250 : 900;
      const anim = lantern.animate([{ transform: 'translate(-50%,0)', opacity: 1 }, { transform: 'translate(-50%,-180px) scale(.6)', opacity: 0 }], { duration: dur, easing: 'ease-out', fill: 'forwards' });
      // hide on a timer, not onfinish: a paused timeline (background tab) must not leave the lantern stuck on screen
      FL.later(() => { lantern.hidden = true; anim.cancel(); lantern.lastChild.textContent = ''; }, dur + 30);
      if (!ctx.reduced) FL.later(() => burst(x, Math.max(20, y - 150)), 700);
      const next = _release(ctx.state); ctx.state.regretReleasedCount = next.regretReleasedCount; ctx.save();
      released++; if (next.regretReleasedCount <= 3) ctx.xp(3, 'L9.r' + next.regretReleasedCount);
      hint.textContent = released === 1 ? 'Gone. Not saved anywhere. Another one, or tap Next.' : released + ' released tonight. Not saved anywhere.';
      ctx.done();
    }
    holdBtn.addEventListener('click', show);
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') show(); });
    let dragY = 0;
    FL.gest.flick(lantern, {
      dir: 'up', minVelocity: 0.5,
      onMove(dx, dy) { dragY = Math.min(0, dy); lantern.style.transform = 'translate(-50%,' + dragY + 'px)'; },
      onFlick: letGo,
      onRelease() { lantern.style.transform = 'translate(-50%,0)'; }
    });
    lantern.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); letGo(); } });
  }

  function sky(el, ctx) {
    const n = ctx.state.regretReleasedCount || 0;
    const svg = h('svg', { viewBox: '0 0 340 160', 'aria-hidden': 'true' });
    for (let i = 0; i < Math.max(1, Math.min(n, 30)); i++) {
      const x = 20 + (i * 83) % 300, y = 20 + (i * 47) % 110;
      svg.appendChild(h('circle', { cx: x, cy: y, r: 9, fill: 'var(--lantern)', opacity: '.18' }));
      svg.appendChild(h('circle', { cx: x, cy: y, r: 3.5, fill: 'var(--lantern)' }));
    }
    el.appendChild(h('div.fig', { style: { height: '160px' } }, svg));
    el.appendChild(h('p.muted', { text: n ? n + (n === 1 ? ' lantern' : ' lanterns') + ' in your sky so far. The lessons stay. The weight doesn’t.' : 'Your sky is ready whenever you are.' }));
  }

  return {
    gesture: 'flick-up',
    _release,
    cards: [
      { type: 'read', kicker: 'Stop 9', text: 'Regrets are lessons that got stuck. You can keep the lesson without carrying the weight. Tonight you set some down.' },
      { type: 'interact', text: 'Nothing you type here is saved. It only exists until you let it go.', small: true, render: release },
      { type: 'payoff', text: 'Regret is information, not a sentence.', render: sky }
    ]
  };
})();
