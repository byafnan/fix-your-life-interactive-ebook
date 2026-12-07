window.FL = window.FL || {};
FL.levels = FL.levels || {};
FL.levels[2] = (function () {
  const h = FL.h;
  const PAIRS = [
    ['I put off my research', '…so nobody can judge my real best effort.'],
    ['I scroll late at night', '…so I don’t have to feel how tired of my days I am.'],
    ['I stay where I’ve outgrown', '…so I never risk looking like a failure.'],
    ['I replay old mistakes', '…so I’m never caught off guard again.'],
    ['I say yes to everything', '…so nobody is ever disappointed in me.']
  ];

  function flipCard(front, back, onFlip) {
    const card = h('button.flip', { 'aria-label': front + '. Tap to flip.', 'aria-pressed': 'false' }, [
      h('span.face.front', [h('small', { text: 'What I do' }), h('span', { text: front })]),
      h('span.face.back', [h('small', { text: 'What it protects' }), h('span', { text: back })])]);
    card.addEventListener('click', () => {
      const on = card.classList.toggle('flipped');
      card.setAttribute('aria-pressed', String(on));
      card.setAttribute('aria-label', (on ? back : front) + '. Tap to flip.');
      onFlip && onFlip();
    });
    return card;
  }

  function examples(el, ctx) {
    const seen = new Set();
    const status = h('p.muted', { style: { margin: 0, fontSize: '14px' }, text: 'Flip at least 3.' });
    const grid = h('div.flips', PAIRS.map((p, i) => flipCard(p[0], p[1], () => {
      seen.add(i); status.textContent = seen.size >= 3 ? 'See the pattern? Tap Next.' : 'Flip ' + (3 - seen.size) + ' more.';
      if (seen.size >= 3) ctx.done();
    })));
    el.appendChild(grid); el.appendChild(status);
  }

  function writePair(el, ctx) {
    const A = ctx.answers;
    const a = h('input#l2-b.field', { maxlength: 60, placeholder: 'I…', value: A.behavior || '' });
    const b = h('input#l2-g.field', { maxlength: 90, placeholder: '…so I never have to…', value: A.hiddenGoal || '' });
    a.value = A.behavior || ''; b.value = A.hiddenGoal || '';
    a.addEventListener('input', () => { A.behavior = a.value; ctx.save(); ctx.refreshNext(); });
    b.addEventListener('input', () => { A.hiddenGoal = b.value; ctx.save(); ctx.refreshNext(); });
    el.appendChild(h('div.write.stack', [h('label', { for: 'l2-b', text: 'A habit you keep but don’t like' }), a,
      h('label', { for: 'l2-g', text: 'What might it be protecting you from?' }), b]));
    ctx.setNextLabel(() => (a.value.trim() || b.value.trim() ? 'Save' : 'Skip'));
    ctx.done();
  }

  function mine(el, ctx) {
    const P = FL.content.placeholder, A = ctx.answers;
    if (!(A.behavior || '').trim() && !(A.hiddenGoal || '').trim()) {
      el.appendChild(h('p.muted', { text: 'You skipped writing one. That’s fine. Keep the question in your pocket.' })); return;
    }
    const c = flipCard(P(A.behavior, 'My habit'), P(A.hiddenGoal, 'Something I haven’t named yet'));
    c.classList.add('solo');
    el.appendChild(c);
  }

  return {
    gesture: 'tap-flip',
    cards: [
      { type: 'read', kicker: 'Stop 2', text: 'Nothing you do is random. Even the habits you hate are quietly working for you, usually to keep you safe.' },
      { type: 'interact', text: 'Tap each card to see what the habit protects.', small: true, render: examples },
      { type: 'payoff', text: 'Every habit serves a goal. Often one you never chose. Change the goal, and the habit loses its job.' },
      { type: 'write', render: writePair },
      { type: 'payoff', text: 'Here’s yours. Tap it.', small: true, render: mine }
    ]
  };
})();
