window.FL = window.FL || {};
FL.levels = FL.levels || {};
FL.levels[10] = (function () {
  const h = FL.h;
  const FRAGS = ['finishes what I start', 'writes before I scroll', 'asks the curious question', 'lets yesterday go',
    'protects my mornings', 'shares unfinished work', 'treats research like play', 'keeps promises to myself'];
  const ACTIONS = ['Write for 25 minutes before opening email', 'Send one unfinished draft to someone', 'Go to bed without my phone twice', 'Spend one hour on the question I’m most curious about'];

  function compare(el, ctx) {
    const P = FL.content.placeholder, st = ctx.state;
    const then = h('div.tues.then', [h('small', { text: 'Tuesday, if nothing changes' }), h('p.utext', { text: P(st.answers.L7.q5, 'Same as today, just more tired.') })]);
    const now = h('div.tues.now', [h('small', { text: 'Tuesday, three years from now' }), h('p.utext', { text: P(ctx.answers.q12, 'Waking up curious, not dreading the day.') })]);
    const stack = h('div.tuesstack', [then, now]);
    const seen = new Set();
    const seg = h('div.seg', { role: 'group', 'aria-label': 'Which Tuesday' });
    const set = k => {
      seen.add(k); stack.classList.toggle('show-now', k === 1);
      [...seg.children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === k)));
      if (seen.size === 2) ctx.done();
    };
    ['Then', 'Now'].forEach((t, i) => seg.appendChild(h('button', { on: { click: () => set(i) } }, t)));
    el.appendChild(seg); el.appendChild(stack);
    set(0);
  }

  function builder(el, ctx) {
    const A = ctx.answers;
    A.q13parts = A.q13parts || [];
    const free = h('input#l10-free.field', { maxlength: 80, placeholder: 'or in your own words…' });
    free.value = A.q13free || '';
    const out = h('div.sentence', [h('span.pre', { text: 'I am the type of person who ' }), h('span.utext')]);
    const chips = h('div.chips');
    const compose = () => {
      const bits = A.q13parts.slice(); if ((A.q13free || '').trim()) bits.push(A.q13free.trim());
      const s = bits.length > 1 ? bits.slice(0, -1).join(', ') + ' and ' + bits[bits.length - 1] : (bits[0] || '…');
      out.lastChild.textContent = s + (bits.length ? '.' : '');
      A.q13 = bits.length ? 'I am the type of person who ' + s + '.' : '';
      ctx.save();
      if (bits.length) ctx.done();
    };
    const draw = () => { chips.innerHTML = ''; FRAGS.forEach(f => chips.appendChild(h('button.chip', { 'aria-pressed': String(A.q13parts.includes(f)), on: { click: () => { A.q13parts = A.q13parts.includes(f) ? A.q13parts.filter(x => x !== f) : A.q13parts.concat(f).slice(-3); draw(); compose(); } } }, f))); };
    free.addEventListener('input', () => { A.q13free = free.value; compose(); });
    el.appendChild(out); el.appendChild(chips); el.appendChild(free);
    el.appendChild(h('p.muted', { style: { fontSize: '14px', margin: 0 }, text: 'Pick up to three.' }));
    draw(); compose();
  }

  function thisWeek(el, ctx) {
    const A = ctx.answers;
    const list = h('div.stage-list');
    const own = h('input#l10-q14.field', { maxlength: 100, placeholder: 'Or write your own' });
    if (A.q14 && !ACTIONS.includes(A.q14)) own.value = A.q14;
    const draw = () => { list.innerHTML = ''; ACTIONS.forEach(a => list.appendChild(h('button.stage', { 'aria-pressed': String(A.q14 === a), on: { click: () => { A.q14 = a; own.value = ''; ctx.save(); draw(); ctx.refreshNext(); } } }, h('b', { text: a })))); };
    own.addEventListener('input', () => { A.q14 = own.value; ctx.save(); draw(); ctx.refreshNext(); });
    el.appendChild(h('div.write', h('label', { for: 'l10-q14', text: FL.content.questions.q14 })));
    el.appendChild(list); el.appendChild(own);
    draw();
    ctx.setNextLabel(() => ((A.q14 || '').trim() ? 'Save' : 'Skip'));
    ctx.done();
  }

  return {
    gesture: 'sentence-builder',
    cards: [
      { type: 'read', kicker: 'Stop 10', text: 'Now the good part. Forget what’s practical. Picture an ordinary day in the life you actually want.' },
      FL.shell.writeCard({ prompt: FL.content.questions.q12, field: 'q12', max: 400, placeholder: 'I wake up and…' }),
      { type: 'interact', text: 'Flip between the two Tuesdays.', small: true, render: compare },
      { type: 'read', text: 'What would you need to believe for that Tuesday to feel normal, not forced? Build the sentence.' },
      { type: 'interact', render: builder },
      { type: 'write', render: thisWeek }
    ]
  };
})();
