window.FL = window.FL || {};
FL.progress = (function () {
  const XP_LEVEL = 50, XP_CARD = 5, LEVELS = 14;
  const clone = o => JSON.parse(JSON.stringify(o));

  function isUnlocked(state, n) { return n === 1 || state.progress.completed.includes(n - 1); }

  function setCard(state, n, idx) {
    const s = clone(state); s.progress.cardIndex[n] = idx; return s;
  }
  function addXp(state, k) { const s = clone(state); s.xp += k; return s; }

  /* mutating helpers for the live session state */
  function reachCard(state, n, i) {
    const pr = state.progress; pr.maxCard = pr.maxCard || {};
    pr.cardIndex[n] = i;
    if (i > (pr.maxCard[n] || 0)) { state.xp += XP_CARD * (i - (pr.maxCard[n] || 0)); pr.maxCard[n] = i; }
    return state;
  }
  function payOnce(state, key, k) {
    state.xpKeys = state.xpKeys || {};
    if (state.xpKeys[key]) return false;
    state.xpKeys[key] = 1; state.xp += k; return true;
  }

  function completeLevel(state, n) {
    const s = clone(state);
    if (!s.progress.completed.includes(n)) { s.progress.completed.push(n); s.xp += XP_LEVEL; }
    s.progress.completed.sort((a, b) => a - b);
    let cur = 1;
    while (cur < LEVELS && s.progress.completed.includes(cur)) cur++;
    s.progress.current = cur;
    delete s.progress.cardIndex[n];
    return s;
  }

  function _prompt(i, state) {
    const list = (FL.content && FL.content.prompts) || [];
    if (!list.length) return '';
    const raw = list[((i % list.length) + list.length) % list.length];
    const who = (state && state.answers && state.answers.L10 && state.answers.L10.q13 || '').trim();
    return raw.replace('{identity}', who ? '"' + who + '"' : 'the old you');
  }

  function endSession(state, today) {
    const s = clone(state);
    if (s.tomorrow.lastShownDate === today && s.tomorrow.lastPrompt) return { state: s, prompt: s.tomorrow.lastPrompt };
    const prompt = _prompt(s.tomorrow.promptIndex, s);
    s.tomorrow.promptIndex = (s.tomorrow.promptIndex + 1) % ((FL.content && FL.content.prompts || []).length || 1);
    s.tomorrow.lastShownDate = today;
    s.tomorrow.lastPrompt = prompt;
    return { state: s, prompt };
  }

  function shouldCheckin(state, today) {
    const t = state.tomorrow, last = t.lastShownDate;
    if (!last || last === today) return false;
    return !t.checkins.some(c => c.date === last);
  }

  function recordCheckin(state, today, answer) {
    const s = clone(state);
    s.tomorrow.checkins.push({ date: s.tomorrow.lastShownDate, prompt: s.tomorrow.lastPrompt, answer: (answer || '').trim() });
    return s;
  }

  function todayStr(d) {
    d = d || new Date();
    const p = n => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }

  return { XP_LEVEL, XP_CARD, LEVELS, isUnlocked, setCard, addXp, reachCard, payOnce, completeLevel, endSession, shouldCheckin, recordCheckin, todayStr, _prompt };
})();
