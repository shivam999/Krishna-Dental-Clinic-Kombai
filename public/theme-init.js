/* Applies the saved (or device) theme before first paint to avoid a flash.
   Kept as an external file because the production CSP only allows scripts from 'self'. */
(function () {
  var theme = 'light';
  try {
    var saved = window.localStorage.getItem('krishna_dental_theme');
    if (saved === 'light' || saved === 'dark') {
      theme = saved;
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      theme = 'dark';
    }
  } catch (e) {}
  var root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'light' ? '#075E63' : '#030303');
})();
