window.FL = window.FL || {};
FL.levels = FL.levels || {};
FL.levels[14] = (function () {
  const h = FL.h;

  function ringData(st) {
    const P = FL.content.placeholder, A = st.answers;
    const daily = (A.L13.daily || []).filter(q => q.text && q.text.trim()).map(q => q.text.trim());
    const rules = (A.L14.constraints || []).filter(x => x && x.trim());
    return [
      { label: 'At stake', text: P(A.L12.s3), col: 'var(--lantern)' },
      { label: 'How I win', text: P(A.L12.s4), col: 'var(--moon)' },
      { label: 'Mission this year', text: P(A.L13.year), col: 'var(--moon)' },
      { label: 'Boss fight this month', text: P(A.L13.month) + ' (vs ' + P(A.L11.boss.name, 'the boss') + ')', col: 'var(--lantern)' },
      { label: 'Daily quests', text: daily.length ? daily.join(' · ') : 'not written yet', col: 'var(--moon)' },
      { label: 'Rules', text: rules.length ? rules.join(' · ') : 'not written yet', col: 'var(--lantern)' }
    ];
  }

  function rulesCard(el, ctx) {
    const A = ctx.answers; A.constraints = A.constraints || [];
    const ph = ['e.g. No phone in bed', 'e.g. Write before email', 'e.g. Ask for help after 30 stuck minutes'];
    el.appendChild(h('div.write', h('label', { for: 'l14-r0', text: 'Every good game has rules. Set 1–3 for yours.' })));
    [0, 1, 2].forEach(i => {
      const inp = h('input.field', { id: 'l14-r' + i, maxlength: 60, placeholder: ph[i], 'aria-label': 'Rule ' + (i + 1) });
      inp.value = A.constraints[i] || '';
      inp.addEventListener('input', () => { A.constraints[i] = inp.value; ctx.save(); ctx.refreshNext(); });
      el.appendChild(inp);
    });
    ctx.setNextLabel(() => (A.constraints.some(x => x && x.trim()) ? 'Save' : 'Skip'));
    ctx.done();
  }

  function lockRings(el, ctx) {
    const data = ringData(ctx.state);
    const svg = h('svg', { viewBox: '-110 -110 220 220', role: 'img', 'aria-label': 'Six rings of your game' });
    const boss = FL.boss.svg(ctx.state.answers.L11.boss, 46);
    boss.setAttribute('x', -23); boss.setAttribute('y', -23);
    const caption = h('div.ringcap', [h('small'), h('b.utext')]);
    const list = h('div.ringlist');
    let locked = 0;
    const rs = data.map((d, i) => 100 - i * 13);
    const circles = data.map((d, i) => {
      const c = h('circle.ring', { r: rs[i], fill: 'none', stroke: d.col, 'stroke-width': 9, opacity: 0, tabindex: -1, role: 'button', 'aria-label': 'Lock ring: ' + d.label });
      svg.appendChild(c); return c;
    });
    svg.appendChild(boss);
    const show = i => {
      const c = circles[i];
      c.setAttribute('opacity', '1'); c.classList.add('waiting'); c.setAttribute('tabindex', 0);
      caption.firstChild.textContent = 'Tap the glowing ring to lock it in';
      caption.lastChild.textContent = data[i].label + ': ' + data[i].text;
      if (!ctx.reduced) c.animate([{ transform: 'scale(1.35)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 450, easing: 'cubic-bezier(.2,.7,.2,1)' });
    };
    const lock = i => {
      if (i !== locked) return;
      const c = circles[i]; c.classList.remove('waiting'); c.classList.add('locked'); c.setAttribute('tabindex', -1);
      list.appendChild(h('div.lensrow', [h('i', { style: { borderColor: data[i].col } }), h('div', [h('small', { text: data[i].label }), h('b.utext', { text: data[i].text })])]));
      locked++; ctx.xp(2);
      if (locked < data.length) FL.later(() => show(locked), ctx.reduced ? 0 : 250);
      else { caption.firstChild.textContent = 'All six rings locked'; caption.lastChild.textContent = 'This is your game.'; ctx.done(); }
    };
    circles.forEach((c, i) => {
      c.addEventListener('click', () => lock(i));
      c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); lock(i); } });
    });
    const btn = h('button.btn', { style: { width: '100%' }, on: { click: () => lock(locked) } }, 'Lock this ring');
    el.appendChild(h('div.fig.ringfig', svg)); el.appendChild(caption); el.appendChild(btn); el.appendChild(list);
    show(0);
  }

  function sheet(st) {
    const wrap = h('div.sheet');
    try {
      const cv = FL.wallpaper.render(st);
      const url = cv.toDataURL('image/png');
      wrap.appendChild(h('img', { src: url, alt: 'Your game sheet wallpaper' }));
      wrap.appendChild(h('p.muted', { text: 'Long-press the image to save it, then set it as your wallpaper.' }));
      wrap.appendChild(h('a.btn', { href: url, download: 'my-game.png' }, 'Download image'));
    } catch (e) { wrap.appendChild(h('p.muted', { text: 'Couldn’t draw the image here, but your answers are safe in the journal.' })); }
    return wrap;
  }

  function finale(el, ctx) {
    // fonts may still be loading: wait for them so the image uses the right type
    const go = () => el.appendChild(sheet(ctx.state));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(go, go); else go();
  }

  function showGame(ctx) {
    const app = document.getElementById('app');
    FL._stopAll && FL._stopAll();
    app.innerHTML = '';
    const back = h('button.btn.ghost', { on: { click: () => FL.shell.home() } }, 'Back to the trail');
    const v = h('div.screen.enter', [h('h2', { text: 'My game' }), h('p.muted', { text: 'Change any answer in your journal and this redraws.' })]);
    app.appendChild(v);
    const go = () => { v.appendChild(sheet(ctx.state)); v.appendChild(back); };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(go, go); else go();
  }

  return {
    gesture: 'ring-lock',
    showGame,
    cards: [
      { type: 'read', kicker: 'Stop 14 · The last one', text: 'Life feels like a grind when there are no stakes and no rules. Games have both. Let’s turn yours into one.' },
      { type: 'write', render: rulesCard },
      { type: 'interact', render: lockRings },
      { type: 'payoff', text: 'Here’s your game. Make it your wallpaper.', small: true, render: finale }
    ]
  };
})();
