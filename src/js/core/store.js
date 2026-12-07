window.FL = window.FL || {};
FL.store = (function () {
  const KEY = 'fixlife.v1';

  function defaultState() {
    return {
      version: 1,
      progress: { completed: [], current: 1, cardIndex: {} },
      xp: 0,
      answers: {
        L1: { now: [], becoming: [] },
        L2: { behavior: '', hiddenGoal: '' },
        L4: { stage: 0 },
        L6: { q1: '', complaints: ['', '', ''], q3: ['', '', ''], q4: '' },
        L7: { q5: '', q6: '', q7: '', q8: '' },
        L8: { q9: '', q10: '', q11: '' },
        L10: { q12: '', q13: '', q14: '' },
        L11: { s1: '', s2: '', boss: { name: '', shape: 0, eyes: 0, color: 0 } },
        L12: { s3: '', s4: '' },
        L13: { year: '', month: '', daily: [] },
        L14: { constraints: [] }
      },
      regretReleasedCount: 0,
      tomorrow: { promptIndex: 0, lastShownDate: null, lastPrompt: '', checkins: [] },
      settings: { theme: 'auto' },
      introSeen: false
    };
  }

  const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
  function merge(base, over) {
    if (!isObj(over)) return base;
    const out = Array.isArray(base) ? base.slice() : Object.assign({}, base);
    for (const k of Object.keys(over)) {
      const b = base[k], o = over[k];
      if (isObj(b) && isObj(o)) out[k] = merge(b, o);
      else if (b !== undefined && b !== null && o !== undefined && o !== null && (typeof b !== typeof o || Array.isArray(b) !== Array.isArray(o))) continue; // wrong type → keep default
      else out[k] = o;
    }
    return out;
  }
  function fromRaw(obj) {
    if (!isObj(obj) || obj.version !== 1) return null;
    return merge(defaultState(), obj);
  }

  function load() {
    let raw;
    try { raw = localStorage.getItem(KEY); }
    catch (e) { return { state: defaultState(), persistent: false }; }
    if (!raw) return { state: defaultState(), persistent: true };
    let parsed = null;
    try { parsed = JSON.parse(raw); } catch (e) { /* corrupt */ }
    return { state: fromRaw(parsed) || defaultState(), persistent: true };
  }
  function save(state) {
    try { localStorage.setItem(KEY, JSON.stringify(state)); return true; }
    catch (e) { return false; }
  }
  function erase() { try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ } }

  function exportCode(state) {
    const bytes = new TextEncoder().encode(JSON.stringify(state));
    let bin = '';
    bytes.forEach(b => { bin += String.fromCharCode(b); });
    return 'FL1:' + btoa(bin);
  }
  function importCode(code) {
    if (typeof code !== 'string') return null;
    code = code.trim();
    if (!code.startsWith('FL1:')) return null;
    try {
      const bin = atob(code.slice(4));
      const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
      return fromRaw(JSON.parse(new TextDecoder().decode(bytes)));
    } catch (e) { return null; }
  }

  return { KEY, defaultState, load, save, erase, exportCode, importCode };
})();
