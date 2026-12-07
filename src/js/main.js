window.FL = window.FL || {};
(function () {
  if (FL.shell && FL.shell.start) FL.shell.start();
  else document.getElementById('app').textContent = 'hello';
})();
