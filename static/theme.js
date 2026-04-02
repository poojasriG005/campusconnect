/* ============================================================
   theme.js — CampusConnect theme switcher
   Place this script at the BOTTOM of every HTML page,
   just before </body>:
     <script src="/static/theme.js"></script>
   ============================================================ */

(function () {
  /* 1. Restore saved theme immediately on page load */
  var saved = localStorage.getItem('cc-theme');
  if (saved === 'dark') {
    document.body.setAttribute('data-theme', 'dark');
  }

  /* 2. Toggle function — called by the button onclick */
  window.toggleTheme = function () {
    var isDark = document.body.getAttribute('data-theme') === 'dark';
    if (isDark) {
      document.body.removeAttribute('data-theme');
      localStorage.setItem('cc-theme', 'light');
    } else {
      document.body.setAttribute('data-theme', 'dark');
      localStorage.setItem('cc-theme', 'dark');
    }
  };
})();