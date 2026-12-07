window.FL = window.FL || {};
FL.levels = FL.levels || {};
FL.levels[5] = (function () {
  const h = FL.h;
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || '#fff';

  function game(el, ctx) {
    const cv = h('canvas', { role: 'img', 'aria-label': 'Steer the boat to the star. Drag left or right, or use arrow keys.' });
    const fig = h('div.fig.seafig', { tabindex: 0 }, cv);
    const pills = ['sense', 'compare', 'correct'].map(t => h('span.pill', { text: t }));
    const info = h('p.muted', { style: { margin: 0, minHeight: '1.6em' }, text: 'Drag left or right to steer. The wind keeps pushing you off.' });
    el.appendChild(fig); el.appendChild(h('div.pills', pills)); el.appendChild(info);

    let Wd = 340, Hd = 420, dpr = 1;
    const c2 = cv.getContext('2d');
    const size = () => { const r = fig.getBoundingClientRect(); Wd = r.width; Hd = r.height; dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = Wd * dpr; cv.height = Hd * dpr; };
    size();
    let attempt = 1, ship, star, wind, windT, steer = 0, elapsed, offCourse, corrections = 0, won = false;
    function reset() {
      ship = { x: Wd / 2, y: Hd - 50, a: -Math.PI / 2 };
      star = { x: Wd * (0.25 + Math.random() * 0.5), y: 60 };
      wind = 0; windT = 0; elapsed = 0; offCourse = false; steer = 0;
    }
    reset();
    const flash = () => { pills.forEach((p, i) => { p.classList.remove('on'); FL.later(() => p.classList.add('on'), i * 220); FL.later(() => p.classList.remove('on'), 900 + i * 220); }); };

    let startX = 0, startSteer = 0;
    FL.gest.drag(fig, {
      onStart(x) { startX = x; startSteer = steer; },
      onMove(x, y, dx) { steer = Math.max(-1, Math.min(1, startSteer + dx / 90)); },
      onEnd() { steer *= 0.5; }
    });
    fig.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') steer = Math.max(-1, steer - 0.35); if (e.key === 'ArrowRight') steer = Math.min(1, steer + 0.35); });

    const ink = css('--ink'), lan = css('--lantern'), moon = css('--moon'), line = css('--line'), surf = css('--surface');
    const speed = 0.055; // px per ms
    function frame(dt) {
      if (won) return false;
      elapsed += dt; windT -= dt;
      if (windT <= 0) { const mag = (0.6 + Math.random() * 0.8) * (attempt > 2 ? 0 : attempt > 1 ? 0.5 : 1); wind = (Math.random() < 0.5 ? -1 : 1) * mag; windT = 2000; }
      ship.a += steer * dt * 0.0028;
      ship.x += Math.cos(ship.a) * speed * dt + wind * dt * 0.018;
      ship.y += Math.sin(ship.a) * speed * dt;
      ship.x = Math.max(16, Math.min(Wd - 16, ship.x)); ship.y = Math.max(16, Math.min(Hd - 16, ship.y));
      const bearing = Math.atan2(star.y - ship.y, star.x - ship.x);
      let err = Math.abs(((ship.a - bearing + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * 180 / Math.PI;
      if (err > 20) offCourse = true;
      else if (err < 10 && offCourse) { offCourse = false; corrections++; flash(); }
      if (Math.hypot(star.x - ship.x, star.y - ship.y) < 24) { won = true; done(); return false; }
      if (elapsed > 45000) { attempt++; info.textContent = 'One more try. The wind is gentler now.'; reset(); }
      draw(bearing);
    }
    function draw() {
      const c = c2; c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.fillStyle = surf; c.fillRect(0, 0, Wd, Hd);
      c.strokeStyle = line; c.lineWidth = 1.5;
      for (let i = 0; i < 7; i++) { const y = 80 + i * 52, off = (elapsed / 30 + i * 40) % 40; c.beginPath(); for (let x = -40 + off; x < Wd; x += 40) { c.moveTo(x, y); c.quadraticCurveTo(x + 10, y - 5, x + 20, y); } c.stroke(); }
      c.strokeStyle = lan; c.globalAlpha = 0.6; c.lineWidth = 2; c.beginPath(); c.moveTo(Wd / 2 - wind * 30, 26); c.lineTo(Wd / 2 + wind * 30, 26); c.stroke(); c.globalAlpha = 1;
      c.fillStyle = ink; c.font = '12px Inter, sans-serif'; c.textAlign = 'center'; c.fillText('wind', Wd / 2, 18);
      c.save(); c.translate(star.x, star.y); c.fillStyle = moon; c.beginPath();
      for (let i = 0; i < 10; i++) { const r = i % 2 ? 7 : 16, a = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); c.restore();
      c.save(); c.translate(ship.x, ship.y); c.rotate(ship.a + Math.PI / 2);
      c.fillStyle = lan; c.beginPath(); c.moveTo(0, -16); c.quadraticCurveTo(11, 0, 8, 12); c.lineTo(-8, 12); c.quadraticCurveTo(-11, 0, 0, -16); c.fill();
      c.fillStyle = ink; c.fillRect(-1.5, -8, 3, 14); c.restore();
    }
    function done() {
      draw();
      info.textContent = 'You made it. You corrected course ' + corrections + (corrections === 1 ? ' time.' : ' times.');
      ctx.answers.corrections = corrections; ctx.save(); ctx.xp(10, 'L5.win'); ctx.done();
    }
    if (ctx.answers.corrections != null) ctx.done();
    FL.anim(frame);
  }

  return {
    gesture: 'steer',
    cards: [
      { type: 'read', kicker: 'Stop 5', text: 'Smart isn’t knowing the way. It’s a loop: aim, act, sense where you are, compare, correct. A thermostat does it. So does a ship.' },
      { type: 'interact', render: game },
      { type: 'payoff', text: 'You drifted, noticed, and corrected. That’s all intelligence is. Any problem is solvable if you keep correcting.' },
      FL.shell.writeCard({ prompt: 'Where in your life have you been drifting without correcting?', field: 'drift', max: 200 })
    ]
  };
})();
