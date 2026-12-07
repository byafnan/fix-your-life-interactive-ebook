window.FL = window.FL || {};
FL.levels = FL.levels || {};
FL.levels[1] = {
  gesture: 'drag-sort',
  cards: [
    { type: 'read', text: 'Stub level one.' },
    { type: 'interact', text: 'Tap the button.', render(el, ctx) { el.appendChild(FL.h('button.btn', { on: { click: ctx.done } }, 'Tap')); } },
    { type: 'payoff', text: 'Nice.' },
    FL.shell.writeCard({ prompt: 'Write anything', field: 'stub' })
  ]
};
