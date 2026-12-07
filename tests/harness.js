window.FL = window.FL || {};
(function () {
  const results = [];
  let group = '';
  function describe(name, fn) { group = name; fn(); group = ''; }
  function it(name, fn) {
    const full = (group ? group + ': ' : '') + name;
    try { fn(); results.push({ name: full, ok: true }); }
    catch (e) { results.push({ name: full, ok: false, err: (e && e.message) || String(e) }); }
  }
  function eq(a, b, msg) {
    const A = JSON.stringify(a), B = JSON.stringify(b);
    if (A !== B) throw new Error((msg ? msg + ' — ' : '') + 'expected ' + B + ' got ' + A);
  }
  function ok(c, msg) { if (!c) throw new Error(msg || 'expected truthy'); }
  function report() {
    const el = document.getElementById('results');
    const fails = results.filter(r => !r.ok);
    const summary = fails.length ? 'FAIL ' + fails.length + '/' + results.length : 'ALL PASS (' + results.length + ')';
    el.innerHTML = '<h1 id="summary">' + summary + '</h1>' + results.map(r =>
      '<div style="color:' + (r.ok ? 'green' : 'crimson') + '">' + (r.ok ? '✓ ' : '✗ ') + r.name + (r.ok ? '' : ' — ' + r.err) + '</div>').join('');
  }
  FL.test = { describe, it, eq, ok, report, results };
})();
