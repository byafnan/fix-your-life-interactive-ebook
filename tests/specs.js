(function () {
  const { describe, it, eq, ok } = FL.test;
  const S = () => FL.store;
  const clone = o => JSON.parse(JSON.stringify(o));

  describe('store', () => {
    it('defaultState has version 1 and answer keys', () => {
      const d = S().defaultState();
      eq(d.version, 1);
      eq(Object.keys(d.answers), ['L1', 'L2', 'L4', 'L6', 'L7', 'L8', 'L10', 'L11', 'L12', 'L13', 'L14']);
    });
    it('save then load round-trips', () => {
      S().save(Object.assign(S().defaultState(), { xp: 7 }));
      eq(S().load().state.xp, 7);
    });
    it('corrupt JSON → defaults, persistent true', () => {
      localStorage.setItem(S().KEY, '{oops');
      const r = S().load();
      eq(r.state, S().defaultState()); eq(r.persistent, true);
    });
    it('version !== 1 → defaults', () => {
      localStorage.setItem(S().KEY, JSON.stringify({ version: 9, xp: 4 }));
      eq(S().load().state.xp, 0);
    });
    it('missing nested keys filled from defaults', () => {
      localStorage.setItem(S().KEY, JSON.stringify({ version: 1, xp: 3 }));
      const s = S().load().state;
      eq(s.answers.L7.q5, ''); eq(s.xp, 3);
    });
    it('null-default fields (lastShownDate) survive save/load', () => {
      const s = S().defaultState(); s.tomorrow.lastShownDate = '2026-12-07';
      S().save(s); eq(S().load().state.tomorrow.lastShownDate, '2026-12-07');
      eq(S().importCode(S().exportCode(s)).tomorrow.lastShownDate, '2026-12-07');
    });
    it('null sections and junk array items are repaired, not loaded', () => {
      const bad = { version: 1, progress: null, tomorrow: null, answers: { L13: { daily: [null, { text: 'ok', time: 'Morning' }] } } };
      localStorage.setItem(S().KEY, JSON.stringify(bad));
      const s = S().load().state;
      eq(s.progress, S().defaultState().progress); eq(s.tomorrow.checkins, []);
      eq(s.answers.L13.daily, [{ text: 'ok', time: 'Morning' }]);
      const s2 = S().importCode(S().exportCode({ version: 1, tomorrow: { checkins: [null, 5, { date: 'd', prompt: 'p', answer: 'a' }] }, progress: { cardIndex: { 3: -1, 4: 'x', 5: 2 } } }));
      eq(s2.tomorrow.checkins.length, 1); eq(s2.progress.cardIndex, { 5: 2 });
      localStorage.removeItem(S().KEY);
    });
    it('storage throwing → save false, load persistent false', () => {
      const g = Storage.prototype.getItem, st = Storage.prototype.setItem;
      Storage.prototype.getItem = () => { throw new Error('blocked'); };
      Storage.prototype.setItem = () => { throw new Error('blocked'); };
      try {
        eq(S().save(S().defaultState()), false);
        const r = S().load();
        eq(r.persistent, false); eq(r.state.version, 1);
      } finally { Storage.prototype.getItem = g; Storage.prototype.setItem = st; }
    });
    it('exportCode → importCode round-trips with emoji', () => {
      const s = S().defaultState(); s.answers.L2.behavior = 'café 🌙';
      eq(S().importCode(S().exportCode(s)).answers.L2.behavior, 'café 🌙');
    });
    it('importCode garbage/empty → null', () => {
      eq(S().importCode('garbage'), null); eq(S().importCode(''), null);
      eq(S().importCode('FL1:!!!'), null);
    });
  });
  localStorage.removeItem('fixlife.v1');

  if (FL.progress) describe('progress', () => {
    const P = FL.progress, d = () => S().defaultState();
    const freeze = o => { Object.freeze(o); Object.values(o).forEach(v => v && typeof v === 'object' && freeze(v)); return o; };
    it('only level 1 unlocked initially', () => { eq(P.isUnlocked(d(), 1), true); eq(P.isUnlocked(d(), 2), false); });
    it('level 2 unlocked after completing 1', () => eq(P.isUnlocked(P.completeLevel(d(), 1), 2), true));
    it('completeLevel twice awards XP once', () => eq(P.completeLevel(P.completeLevel(d(), 1), 1).xp, 50));
    it('current moves to lowest unfinished', () => {
      let s = d(); [1, 2, 4].forEach(n => s = P.completeLevel(s, n)); eq(s.progress.current, 3);
    });
    it('reachCard position persists across save/load', () => {
      S().save(P.reachCard(d(), 6, 3)); eq(S().load().state.progress.cardIndex['6'], 3);
      localStorage.removeItem(S().KEY);
    });
    it('endSession rotates prompts and wraps after 9', () => {
      let s = d(); const seen = [];
      for (let i = 0; i < 10; i++) { const r = P.endSession(s, '2026-12-' + (10 + i)); seen.push(r.prompt); s = r.state; }
      eq(seen[0], P._prompt(0, s)); ok(seen[1] !== seen[0]); eq(seen[9], seen[0]);
    });
    it('shouldCheckin: same day false, next day true, after record false', () => {
      let s = P.endSession(d(), '2026-12-07').state;
      eq(P.shouldCheckin(s, '2026-12-07'), false);
      eq(P.shouldCheckin(s, '2026-12-08'), true);
      s = P.recordCheckin(s, '2026-12-08', 'noticed things');
      eq(P.shouldCheckin(s, '2026-12-08'), false);
      eq(s.tomorrow.checkins[0].date, '2026-12-07');
      ok(s.tomorrow.checkins[0].prompt.length > 0);
    });
    it('card XP paid once per card even after Back/Next and replay', () => {
      const s = d();
      P.reachCard(s, 2, 1); P.reachCard(s, 2, 0); P.reachCard(s, 2, 1); P.reachCard(s, 2, 2);
      eq(s.xp, 2 * P.XP_CARD); eq(s.progress.cardIndex[2], 2);
      const done = P.completeLevel(s, 2); P.reachCard(done, 2, 1); P.reachCard(done, 2, 2);
      eq(done.xp, 2 * P.XP_CARD + P.XP_LEVEL);
    });
    it('payOnce pays a keyed reward only once', () => {
      const s = d();
      eq(P.payOnce(s, 'L6.bubble.0', 2), true); eq(P.payOnce(s, 'L6.bubble.0', 2), false); eq(s.xp, 2);
    });
    it('endSession twice the same day keeps the same prompt', () => {
      const a = P.endSession(d(), '2026-12-07'); const b = P.endSession(a.state, '2026-12-07');
      eq(b.prompt, a.prompt); eq(b.state.tomorrow.promptIndex, a.state.tomorrow.promptIndex);
    });
    it('no checkin before any session', () => eq(P.shouldCheckin(d(), '2026-12-08'), false));
    it('input state not mutated', () => {
      const s = freeze(d());
      P.completeLevel(s, 1); P.endSession(s, '2026-12-07');
      eq(s.xp, 0);
    });
    it('todayStr is YYYY-MM-DD local', () => eq(P.todayStr(new Date(2026, 0, 5)), '2026-01-05'));
  });

  if (FL.content && FL.content.levels) describe('content', () => {
    const C = FL.content;
    it('14 levels with acts', () => {
      eq(C.levels.length, 14);
      eq(C.levels.map(l => l.act).join(''), '11111222223333');
    });
    it('stages/loop/prompts/questions', () => {
      eq(C.stages.length, 9); eq(C.stages[0].name, 'Impulsive'); eq(C.stages[8].name, 'Unitive');
      eq(C.loop.length, 9); eq(C.prompts.length, 9);
      for (let i = 1; i <= 14; i++) ok(C.questions['q' + i], 'q' + i);
      for (let i = 1; i <= 4; i++) ok(C.questions['s' + i], 's' + i);
    });
    it('hooks/takeaways ≤ 20 words', () => C.levels.forEach(l => {
      ok(l.hook.split(/\s+/).length <= 20, l.title + ' hook'); ok(l.takeaway.split(/\s+/).length <= 20, l.title + ' takeaway');
    }));
    it('placeholder', () => {
      eq(C.placeholder('  '), 'not written yet'); eq(C.placeholder(undefined, 'x'), 'x'); eq(C.placeholder(' hi '), 'hi');
    });
    it('credit url', () => eq(C.credit.url, 'https://x.com/thedankoe/status/2010751592346030461'));
  });

  if (FL.shell && FL.shell.validateLevel) describe('content rules', () => {
    it('h() throws on a selector it cannot read', () => {
      let threw = false; try { FL.h('textarea.code#x'); } catch (e) { threw = true; }
      ok(threw, 'class before id must throw'); eq(FL.h('textarea#x.code').id, 'x');
    });
    it('validateLevel flags adjacent same type', () =>
      ok(FL.shell.validateLevel({ cards: [{ type: 'read', text: 'a' }, { type: 'read', text: 'b' }] }).length > 0));
    it('validateLevel flags 41-word text', () =>
      ok(FL.shell.validateLevel({ cards: [{ type: 'read', text: Array(41).fill('w').join(' ') }] }).length > 0));
    const nums = Object.keys(FL.levels || {}).map(Number).sort((a, b) => a - b);
    it('all 14 level files loaded', () => eq(nums, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]));
    it('every level passes validateLevel (' + nums.length + ' levels)', () =>
      nums.forEach(n => eq(FL.shell.validateLevel(FL.levels[n]), [], 'L' + n)));
    it('adjacent levels differ in gesture; all unique', () => {
      const g = nums.map(n => FL.levels[n].gesture);
      g.forEach(x => ok(x, 'gesture set'));
      eq(new Set(g).size, g.length, 'unique');
    });
  });

  if (FL.gest) describe('gestures', () => {
    it('hitZone', () => {
      const z = { getBoundingClientRect: () => ({ left: 10, top: 10, right: 110, bottom: 60 }) };
      eq(FL.gest.hitZone(50, 30, z), true); eq(FL.gest.hitZone(5, 30, z), false);
    });
    it('pinch: lifting one finger does not make the zoom jump', () => {
      const el = document.createElement('div'); document.body.appendChild(el);
      let last = 1; FL.gest.pinch(el, { onScale: s => { last = s; } });
      const fire = (type, id, y) => el.dispatchEvent(new PointerEvent(type, { pointerId: id, clientX: 0, clientY: y, bubbles: true }));
      fire('pointerdown', 1, 100); fire('pointerdown', 2, 200);
      fire('pointermove', 1, 0); fire('pointermove', 2, 300); // fingers spread 100 → 300: scale 3
      fire('pointerup', 2, 300);
      fire('pointermove', 1, 1); // one finger left, moved 1px
      el.remove();
      ok(Math.abs(last - 3) < 0.1, 'scale jumped to ' + last.toFixed(2));
    });
    it('velocity', () => {
      const v = FL.gest._velocity([{ x: 0, y: 100, t: 0 }, { x: 0, y: 50, t: 50 }, { x: 0, y: 0, t: 100 }]);
      eq(Math.round(v.vy * 10) / 10, -1);
    });
  });

  if (FL.wallpaper) describe('wallpaper', () => {
    const W = FL.wallpaper;
    const c = document.createElement('canvas').getContext('2d'); c.font = '40px sans-serif';
    it('fitText clamps with ellipsis', () => {
      const lines = W.fitText(c, Array(100).fill('words').join(' '), 600, 2);
      eq(lines.length, 2); ok(lines[1].endsWith('…'));
    });
    it('fitText breaks long word', () => {
      const lines = W.fitText(c, 'x'.repeat(200), 300, 5);
      ok(lines.length > 1); lines.forEach(l => ok(c.measureText(l).width <= 300 + 1));
    });
    it('render default state 1080×2340', () => {
      const cv = W.render(S().defaultState()); eq([cv.width, cv.height], [1080, 2340]);
    });
    it('long answers in every row stay above the footer', () => {
      const s = S().defaultState(), long = Array(80).fill('longword').join(' ');
      s.answers.L12.s3 = long; s.answers.L12.s4 = long; s.answers.L13.year = long; s.answers.L13.month = long;
      s.answers.L13.daily = [{ text: long, time: 'Morning' }, { text: long, time: 'Evening' }]; s.answers.L14.constraints = [long, long];
      const cv = W.render(s); ok(cv._bottom <= 2240, 'bottom ' + cv._bottom);
    });
    it('render with emoji', () => {
      const s = S().defaultState(); s.answers.L12.s3 = '🔥🔥 no more drifting 🌙'; W.render(s);
    });
  });

  if (FL.levels && FL.levels[9] && FL.levels[9]._release) describe('L9', () => {
    it('release never stores text, increments count', () => {
      const s = S().defaultState();
      const out = FL.levels[9]._release(s, 'I wasted my twenties');
      eq(out.regretReleasedCount, 1); ok(!('L9' in out.answers)); ok(!JSON.stringify(out).includes('twenties'));
    });
  });
})();
FL.test.report();
