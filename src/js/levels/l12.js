window.FL = window.FL || {};
FL.levels = FL.levels || {};
FL.levels[12] = (function () {
  const h = FL.h;
  const STOP = new Set('i me my myself we our you your the a an and or but if so to of in on at for with from by as is am are was were be been being it its this that these those there then than just very really still even also not no do does did have has had will would can could should up down out into over about what who when where why how all any some more most much many one two three get got like feel feels make made go going day days year years time thing things every each same only own'.split(' '));

  function topWords(texts, n) {
    const f = new Map();
    texts.join(' ').toLowerCase().replace(/[^a-zÀ-ɏ'\s-]/g, ' ').split(/\s+/).forEach(w => {
      w = w.replace(/^[-']+|[-']+$/g, '');
      if (w.length < 3 || STOP.has(w)) return;
      f.set(w, (f.get(w) || 0) + 1);
    });
    return [...f.entries()].sort((a, b) => b[1] - a[1] || b[0].length - a[0].length).slice(0, n).map(e => e[0]);
  }

  function press(side) {
    return function (el, ctx) {
      const A = ctx.answers, st = ctx.state;
      const src = side === 'anti' ? [st.answers.L7.q5, st.answers.L7.q6, st.answers.L7.q7] : [st.answers.L10.q12, st.answers.L10.q13];
      let tiles = topWords(src.filter(Boolean), 8);
      if (tiles.length < 4) tiles = tiles.concat(FL.content.defaultTiles.slice(side === 'anti' ? 0 : 4, side === 'anti' ? 4 : 8)).slice(0, 8);
      const field = side === 'anti' ? 's3' : 's4';
      const col = side === 'anti' ? 'var(--lantern)' : 'var(--moon)';
      const inPress = [];
      const tray = h('div.chips');
      const plate = h('div.press', { style: { '--c': col } }, [h('div.press-top'), h('div.chips.press-in'), h('div.press-hint', { text: 'Drag words in here' })]);
      const ta = h('textarea', { id: 'l12-' + field, maxlength: 200, placeholder: side === 'anti' ? 'I refuse to let my life become…' : 'I’m building toward…' });
      ta.value = A[field] || '';
      const count = h('div.count');
      const wc = () => (ta.value.trim() ? ta.value.trim().split(/\s+/).length : 0);
      const btn = h('button.btn.primary', { style: { width: '100%' } }, 'Press it into one line');
      const line = h('div.glowline', { style: { '--c': col }, hidden: true });
      const upd = () => { const n = wc(); count.textContent = n + ' / 20 words'; count.style.color = n > 20 ? 'var(--lantern)' : ''; btn.disabled = n === 0 || n > 20; };
      ta.addEventListener('input', () => { A[field] = ta.value; ctx.save(); upd(); });
      const put = (w, chip) => { if (inPress.includes(w)) return; inPress.push(w); chip.remove(); plate.children[1].appendChild(h('span.chip.glow', { text: w })); plate.lastChild.hidden = true; };
      tiles.forEach(w => {
        const chip = h('button.chip.drag', { 'aria-label': w + '. Tap or drag into the press.' }, w);
        let moved = false;
        FL.gest.drag(chip, {
          onStart() { moved = false; chip.classList.add('lift'); },
          onMove(x, y, dx, dy) { if (Math.abs(dx) + Math.abs(dy) > 6) moved = true; chip.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; },
          onEnd(x, y) { chip.classList.remove('lift'); chip.style.transform = ''; if (!moved || FL.gest.hitZone(x, y, plate)) put(w, chip); }
        });
        chip.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); put(w, chip); } });
        tray.appendChild(chip);
      });
      btn.addEventListener('click', () => {
        btn.disabled = true;
        A[field] = ta.value.trim(); ctx.save();
        plate.classList.add('squeeze');
        FL.later(() => { line.hidden = false; line.textContent = A[field]; ctx.xp(5, 'L12.' + field); ctx.done(); }, ctx.reduced ? 50 : 650);
      });
      el.appendChild(tray); el.appendChild(plate);
      el.appendChild(h('div.write', [h('label', { for: ta.id, text: FL.content.questions[field] }), ta, count]));
      el.appendChild(btn); el.appendChild(line);
      upd();
      if ((A[field] || '').trim()) { line.hidden = false; line.textContent = A[field]; ctx.done(); }
      // skippable: allow moving on without pressing
      ctx.setNextLabel(() => (line.hidden ? 'Skip' : 'Next'));
      ctx.done();
    };
  }

  function both(el, ctx) {
    const P = FL.content.placeholder, A = ctx.answers;
    el.appendChild(h('div.glowline', { style: { '--c': 'var(--lantern)' } }, [h('small', { text: 'I refuse' }), h('span.utext', { text: P(A.s3) })]));
    el.appendChild(h('div.glowline', { style: { '--c': 'var(--moon)' } }, [h('small', { text: 'I’m building' }), h('span.utext', { text: P(A.s4) })]));
  }

  return {
    gesture: 'press',
    _topWords: topWords,
    cards: [
      { type: 'read', kicker: 'Stop 12', text: 'You’ve written a lot. Now squeeze it. One sentence for what you refuse, one for what you’re building.' },
      { type: 'interact', render: press('anti') },
      { type: 'read', text: 'Now the other side. Use the words from your good Tuesday.' },
      { type: 'interact', render: press('vision') },
      { type: 'payoff', text: 'Your two lines. Short enough to remember on a bad day.', small: true, render: both }
    ]
  };
})();
