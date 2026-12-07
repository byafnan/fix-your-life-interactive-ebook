window.FL = window.FL || {};

/* animation registry: every rAF loop and timer a card starts is stopped when the screen changes */
(function () {
  const loops = new Set();
  FL._raf = 0;
  FL.anim = function (step) {
    const h = { on: true, id: 0 };
    let last = performance.now();
    const tick = now => { if (!h.on) return; const dt = Math.min(50, now - last); last = now; if (step(dt, now) === false) return stop(); h.id = requestAnimationFrame(tick); };
    function stop() { if (!h.on) return; h.on = false; cancelAnimationFrame(h.id); loops.delete(stop); FL._raf = loops.size; }
    loops.add(stop); FL._raf = loops.size; h.id = requestAnimationFrame(tick);
    return stop;
  };
  FL.later = function (fn, ms) { const id = setTimeout(() => { loops.delete(stop); fn(); }, ms); function stop() { clearTimeout(id); loops.delete(stop); } loops.add(stop); return stop; };
  FL._stopAll = function () { [...loops].forEach(s => s()); FL._raf = 0; };
})();

FL.gest = (function () {
  function hitZone(x, y, zone) {
    const r = zone.getBoundingClientRect();
    return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  }
  function _velocity(points) {
    if (points.length < 2) return { vx: 0, vy: 0 };
    const a = points[0], b = points[points.length - 1], dt = Math.max(1, b.t - a.t);
    return { vx: (b.x - a.x) / dt, vy: (b.y - a.y) / dt };
  }
  function prep(el) { el.style.touchAction = 'none'; }

  /* drag: callbacks get client coords and deltas from start */
  function drag(el, o) {
    prep(el);
    let sx = 0, sy = 0, id = null;
    const down = e => { if (id !== null) return; id = e.pointerId; sx = e.clientX; sy = e.clientY; try { el.setPointerCapture(id); } catch (_) {} o.onStart && o.onStart(e.clientX, e.clientY, e); };
    const move = e => { if (e.pointerId !== id) return; o.onMove && o.onMove(e.clientX, e.clientY, e.clientX - sx, e.clientY - sy, e); };
    const up = e => { if (e.pointerId !== id) return; id = null; o.onEnd && o.onEnd(e.clientX, e.clientY, e.clientX - sx, e.clientY - sy, e); };
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    return () => { el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
  }

  /* press and hold: progress 0..1, completes after ms; releasing early drains back */
  function hold(el, o) {
    prep(el);
    const ms = o.ms || 1200; let p = 0, holding = false, stop = null;
    const loop = () => { if (stop) return; stop = FL.anim(dt => {
      p = Math.max(0, Math.min(1, p + (holding ? dt / ms : -dt / (ms * 0.6))));
      o.onProgress && o.onProgress(p);
      if (p >= 1) { holding = false; stop = null; o.onComplete && o.onComplete(); return false; }
      if (p <= 0 && !holding) { stop = null; return false; }
    }); };
    const down = e => { e.preventDefault(); holding = true; try { el.setPointerCapture(e.pointerId); } catch (_) {} loop(); };
    const up = () => { holding = false; };
    const key = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); p = 1; o.onProgress && o.onProgress(1); o.onComplete && o.onComplete(); } };
    el.addEventListener('pointerdown', down); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('pointerleave', up); el.addEventListener('keydown', key);
    return () => { el.removeEventListener('pointerdown', down); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); el.removeEventListener('pointerleave', up); el.removeEventListener('keydown', key); };
  }

  /* flick: fast release in a direction */
  function flick(el, o) {
    const min = o.minVelocity || 0.6; let pts = [];
    return drag(el, {
      onStart(x, y) { pts = [{ x, y, t: performance.now() }]; o.onStart && o.onStart(); },
      onMove(x, y, dx, dy) { pts.push({ x, y, t: performance.now() }); if (pts.length > 6) pts.shift(); o.onMove && o.onMove(dx, dy); },
      onEnd(x, y, dx, dy) {
        const v = _velocity(pts);
        const ok = o.dir === 'up' ? (v.vy < -min || dy < -120) : (v.vy > min || dy > 120);
        if (ok) o.onFlick && o.onFlick(v); else o.onRelease && o.onRelease();
      }
    });
  }

  /* pinch: two pointers → scale; one pointer → vertical drag maps to scale */
  function pinch(el, o) {
    prep(el);
    const ps = new Map(); let base = 0, startScale = 1, cur = 1;
    const dist = () => { const [a, b] = [...ps.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    const down = e => { ps.set(e.pointerId, { x: e.clientX, y: e.clientY, y0: e.clientY }); try { el.setPointerCapture(e.pointerId); } catch (_) {} startScale = cur; if (ps.size === 2) base = dist(); };
    const move = e => {
      const p = ps.get(e.pointerId); if (!p) return; p.x = e.clientX; p.y = e.clientY;
      if (ps.size === 2 && base) cur = startScale * dist() / base;
      else if (ps.size === 1) cur = startScale * Math.pow(1.006, p.y0 - p.y);
      o.onScale && o.onScale(cur);
    };
    // re-anchor the fingers still down, or the one-finger drag measures from where it started and the zoom jumps
    const up = e => { ps.delete(e.pointerId); ps.forEach(q => { q.y0 = q.y; }); startScale = cur; base = 0; o.onEnd && o.onEnd(cur); };
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    return { set(s) { cur = s; startScale = s; }, off() { el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); } };
  }

  return { hitZone, _velocity, drag, hold, flick, pinch };
})();
