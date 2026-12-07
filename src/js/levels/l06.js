window.FL = window.FL || {};
FL.levels = FL.levels || {};
FL.levels[6] = (function () {
  const h = FL.h, Q = () => FL.content.questions;

  function inflate(el, ctx) {
    const A = ctx.answers;
    A.complaints = A.complaints || ['', '', '']; A.inflated = A.inflated || [false, false, false];
    const status = h('p.muted', { style: { margin: 0, fontSize: '14px' } });
    const upd = () => { const n = A.inflated.filter(Boolean).length; status.textContent = n ? n + ' of 3 named. Fill more, or tap Next.' : 'Type a complaint, then press and hold its bubble.'; if (n) ctx.done(); };
    el.appendChild(h('div.stack', [0, 1, 2].map(i => {
      const inp = h('input.field', { id: 'l6-c' + i, maxlength: 60, placeholder: ['e.g. "I never have time to read"', 'e.g. "My supervisor doesn’t get it"', 'e.g. "I’m always tired"'][i], 'aria-label': 'Complaint ' + (i + 1) });
      inp.value = A.complaints[i] || '';
      const txt = h('span.btxt');
      const bub = h('button.bubble', { 'aria-label': 'Press and hold to inflate complaint ' + (i + 1) }, txt);
      const setP = p => { bub.style.setProperty('--p', p); bub.classList.toggle('full', p >= 1); };
      const label = () => { txt.textContent = (A.complaints[i] || '').trim() || 'hold'; };
      inp.addEventListener('input', () => { A.complaints[i] = inp.value; ctx.save(); label(); });
      label();
      if (A.inflated[i]) setP(1);
      FL.gest.hold(bub, { ms: 1200, onProgress: p => { if (!A.inflated[i]) setP(p); }, onComplete: () => { A.inflated[i] = true; setP(1); ctx.save(); ctx.xp(2, 'L6.bubble.' + i); upd(); } });
      return h('div.brow', [inp, h('div.bwrap', bub)]);
    })));
    el.appendChild(status); upd();
  }

  function seeThrough(el, ctx) {
    const A = ctx.answers, P = FL.content.placeholder;
    A.q3 = A.q3 || ['', '', ''];
    const out = h('div.stack');
    const rows = [0, 1, 2].filter(i => A.inflated && A.inflated[i]);
    if (!rows.length) { el.appendChild(h('p.muted', { text: 'No bubbles yet. That’s okay. Try this with any habit you complain about.' })); ctx.done(); return; }
    rows.forEach(i => {
      const inp = h('input.field', { id: 'l6-q3-' + i, maxlength: 90, placeholder: 'They’d think I want…', 'aria-label': 'What would an observer think you want, for complaint ' + (i + 1) });
      inp.value = A.q3[i] || '';
      inp.addEventListener('input', () => { A.q3[i] = inp.value; ctx.save(); });
      const bub = h('button.bubble.full.see', { 'aria-label': 'Look through this complaint' }, h('span.btxt', { text: P(A.complaints[i], 'Complaint ' + (i + 1)) }));
      const ans = h('div.seeans', { hidden: !A.q3[i] && !A.seen?.[i] }, [inp]);
      bub.addEventListener('click', () => { bub.classList.add('clear'); ans.hidden = false; inp.focus(); A.seen = A.seen || []; A.seen[i] = true; ctx.save(); ctx.done(); });
      if (A.seen && A.seen[i]) { bub.classList.add('clear'); ctx.done(); }
      out.appendChild(h('div.panel.stack', [h('div.bwrap', bub), ans]));
    });
    el.appendChild(out);
  }

  function secret(el, ctx) {
    const A = ctx.answers;
    const ta = h('textarea#l6-q4', { maxlength: 280, placeholder: 'Only you will see this.' });
    ta.value = A.q4 || '';
    const veil = h('button.veil', { 'aria-label': 'Hidden answer. Tap to show.' }, [h('span.utext', { text: A.q4 || '' }), h('b', { text: 'Tap to show' })]);
    const showVeil = on => { veil.hidden = !on; ta.hidden = on; veil.firstChild.textContent = A.q4 || ''; };
    ta.addEventListener('input', () => { A.q4 = ta.value; ctx.save(); ctx.refreshNext(); });
    ta.addEventListener('blur', () => { if (ta.value.trim()) showVeil(true); });
    veil.addEventListener('click', () => { showVeil(false); ta.focus(); });
    el.appendChild(h('div.write', [h('label', { for: 'l6-q4', text: Q().q4 }), ta, veil]));
    showVeil(!!(A.q4 || '').trim());
    ctx.setNextLabel(() => ((A.q4 || '').trim() ? 'Save' : 'Skip'));
    ctx.done();
  }

  return {
    gesture: 'hold-inflate',
    cards: [
      { type: 'read', kicker: 'Stop 6 · Act 2 begins', text: 'Now we dig. If you don’t hate something, you’ll tolerate it, sometimes for years. Let’s name the quiet stuff.' },
      FL.shell.writeCard({ prompt: 'What quiet, steady dissatisfaction have you learned to live with?', field: 'q1', max: 240 }),
      { type: 'interact', text: 'Three things you keep complaining about but never change. Hold each bubble until it’s full.', small: true, render: inflate },
      { type: 'read', text: 'Now look at them from outside. Someone who only watched what you do, not what you say: what would they think you actually want?' },
      { type: 'interact', text: 'Tap a bubble to see through it.', small: true, render: seeThrough },
      { type: 'write', render: secret }
    ]
  };
})();
