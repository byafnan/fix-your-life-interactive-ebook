window.FL = window.FL || {};
FL.wallpaper = (function () {
  const W = 1080, H = 2340;
  /* the wallpaper is its own night world: fixed palette regardless of theme */
  const C = { bg: '#0f1c1a', band: '#172825', ink: '#eef2ea', muted: '#a5b5ad', lantern: '#ff7a5c', moon: '#9fd0ff', line: '#2c4540' };

  function fitText(ctx, text, maxWidth, maxLines) {
    const words = String(text || '').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
    const lines = []; let cur = '';
    const fits = s => ctx.measureText(s).width <= maxWidth;
    const pushWord = w => {
      // break a single word that's too long on its own
      while (!fits(w)) {
        let i = w.length - 1;
        while (i > 1 && !fits(w.slice(0, i))) i--;
        lines.push(w.slice(0, i)); w = w.slice(i);
      }
      return w;
    };
    for (const w of words) {
      const t = cur ? cur + ' ' + w : w;
      if (fits(t)) { cur = t; continue; }
      if (cur) lines.push(cur);
      cur = pushWord(w);
    }
    if (cur) lines.push(cur);
    if (lines.length <= maxLines) return lines;
    const out = lines.slice(0, maxLines);
    let last = out[maxLines - 1];
    while (last && !fits(last + '…')) last = last.slice(0, -1);
    out[maxLines - 1] = last.replace(/\s+$/, '') + '…';
    return out;
  }

  function render(state) {
    const P = (FL.content && FL.content.placeholder) || ((v, f) => (v && String(v).trim()) || f || 'not written yet');
    const A = state.answers;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d');
    const serif = '"Fraunces", Georgia, serif', sans = '"Inter", system-ui, sans-serif';
    c.fillStyle = C.bg; c.fillRect(0, 0, W, H);
    // rings motif
    const cx = W / 2, cy = 470;
    [300, 252, 204, 156, 108, 60].forEach((r, i) => {
      c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2);
      c.strokeStyle = i % 2 ? C.line : (i === 0 ? C.lantern : C.moon); c.globalAlpha = i === 0 ? 0.9 : 0.5; c.lineWidth = i === 0 ? 6 : 3; c.stroke();
    });
    c.globalAlpha = 1;
    if (FL.boss && FL.boss.draw) FL.boss.draw(c, A.L11.boss, cx, cy, 130);
    else { c.fillStyle = C.lantern; c.beginPath(); c.arc(cx, cy, 50, 0, 7); c.fill(); }
    c.fillStyle = C.ink; c.textAlign = 'center'; c.font = '600 84px ' + serif;
    c.fillText('My game', cx, 880);
    c.fillStyle = C.muted; c.font = '36px ' + sans;
    c.fillText(fitText(c, P(A.L11.boss.name, 'The boss') + ' is this month’s boss fight', 900, 1)[0], cx, 936);

    const daily = (A.L13.daily || []).filter(q => q && q.text && q.text.trim()).map(q => (q.time ? q.time + ': ' : '') + q.text.trim());
    const rules = (A.L14.constraints || []).filter(x => x && x.trim());
    const rows = [
      ['At stake', P(A.L12.s3, 'what I refuse to let my life become'), C.lantern],
      ['How I win', P(A.L12.s4, 'what I’m building toward'), C.moon],
      ['Mission this year', P(A.L13.year), C.ink],
      ['Boss fight this month', P(A.L13.month), C.ink],
      ['Daily quests', daily.length ? daily.join(' · ') : 'not written yet', C.ink],
      ['Rules', rules.length ? rules.join(' · ') : 'not written yet', C.ink]
    ];
    let y = 1010; c.textAlign = 'left';
    rows.forEach(([label, text, col]) => {
      c.fillStyle = C.line; c.fillRect(90, y, 900, 2);
      c.fillStyle = col === C.ink ? C.muted : col; c.font = '600 32px ' + sans; c.fillText(label, 90, y + 50);
      c.fillStyle = C.ink; c.font = '42px ' + serif;
      const lines = fitText(c, text, 900, 2);
      lines.forEach((l, i) => c.fillText(l, 90, y + 104 + i * 52));
      y += 104 + (lines.length - 1) * 52 + 36;
    });
    c.fillStyle = C.muted; c.font = '30px ' + sans; c.textAlign = 'center';
    c.fillText('Fix Your Life · one stop at a time', cx, H - 60);
    cv._bottom = y;
    return cv;
  }

  return { W, H, fitText, render };
})();
