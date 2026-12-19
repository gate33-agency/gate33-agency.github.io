// Prices in shekels for every visitor (Ahmed 19 Dec). Pages are built with AED in the text and ILS in data-ils; ?cur=aed keeps AED (for checks).
(function () {
  try {
    var q = (new URLSearchParams(location.search).get('cur') || '').toLowerCase();
    if (q === 'aed') return;
    document.documentElement.dataset.cur = 'ILS';
    document.querySelectorAll('[data-ils]').forEach(function (e) {
      var v = e.getAttribute('data-ils'); if (!v) return;
      e.textContent = v; if (e.hasAttribute('data-count')) e.setAttribute('data-count', v);
    });
  } catch (e) {}
})();
