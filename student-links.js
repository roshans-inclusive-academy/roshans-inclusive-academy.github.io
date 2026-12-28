/* =========================================================
   Student links: the search box that narrows the list
   ========================================================= */
(function () {
  'use strict';

  var LANG = (document.documentElement.lang || 'en').toLowerCase().indexOf('hi') === 0 ? 'hi' : 'en';
  var T = {
    en: { one: '%d link shown.', many: '%d links shown.', none: 'No link matches that word. Clear the box to see all %d links.', all: 'All %d links shown.' },
    hi: { one: '%d लिंक दिख रहा है।', many: '%d लिंक दिख रहे हैं।', none: 'इस शब्द से कोई लिंक नहीं मिला। बॉक्स खाली कीजिए, सब %d लिंक दिख जाएँगे।', all: 'सब %d लिंक दिख रहे हैं।' }
  }[LANG];

  var box = document.getElementById('linkSearch');
  var count = document.getElementById('linkCount');
  var items = Array.prototype.slice.call(document.querySelectorAll('[data-link]'));
  if (!box || !count || !items.length) return;

  var total = items.length;

  function textOf(li) {
    return (li.textContent || '').toLowerCase();
  }

  function apply() {
    var q = box.value.trim().toLowerCase();
    var shown = 0;
    items.forEach(function (li) {
      var match = !q || textOf(li).indexOf(q) !== -1;
      if (match) { li.removeAttribute('hidden'); shown++; }
      else { li.setAttribute('hidden', 'hidden'); }
    });
    var msg;
    if (shown === 0) { msg = T.none.replace('%d', String(total)); }
    else if (!q) { msg = T.all.replace('%d', String(total)); }
    else { msg = (shown === 1 ? T.one : T.many).replace('%d', String(shown)); }
    count.textContent = msg;
    if (typeof window.rkSpeak === 'function') { window.rkSpeak(msg); }
  }

  box.addEventListener('input', apply);
  box.addEventListener('search', apply);
  apply();
})();
