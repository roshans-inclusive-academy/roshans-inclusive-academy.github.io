/* =========================================================
   Resume builder
   Everything here happens in the browser. Nothing is sent
   anywhere, and no account is needed.
   ========================================================= */
(function () {
  'use strict';

  var LANG = (document.documentElement.lang || 'en').toLowerCase().indexOf('hi') === 0 ? 'hi' : 'en';

  var T = {
    en: {
      ready: 'Your resume is ready below. It has %d sections.',
      needName: 'Please enter your name first.',
      cleared: 'The form is cleared and the resume is gone.',
      nothing: 'There is nothing to print yet. Fill in your name, then press Show my resume.',
      restored: 'Your saved draft is filled in again.',
      about: 'About me',
      education: 'Education',
      skills: 'Skills',
      languages: 'Languages',
      experience: 'Experience and activities',
      achievements: 'Achievements'
    },
    hi: {
      ready: 'आपका रिज़्यूमे नीचे तैयार है। इसमें %d भाग हैं।',
      needName: 'पहले अपना नाम लिखिए।',
      cleared: 'फ़ॉर्म खाली कर दिया गया है और रिज़्यूमे हटा दिया गया है।',
      nothing: 'अभी प्रिंट करने के लिए कुछ नहीं है। अपना नाम लिखिए, फिर "मेरा रिज़्यूमे दिखाइए" दबाइए।',
      restored: 'आपका सहेजा हुआ ड्राफ़्ट फिर से भर दिया गया है।',
      about: 'मेरे बारे में',
      education: 'शिक्षा',
      skills: 'कौशल',
      languages: 'भाषाएँ',
      experience: 'अनुभव और गतिविधियाँ',
      achievements: 'उपलब्धियाँ'
    }
  }[LANG];

  var form = document.getElementById('resumeForm');
  var doc = document.getElementById('resumeDoc');
  var statusEl = document.getElementById('resumeStatus');
  var printBtn = document.getElementById('resumePrint');
  var clearBtn = document.getElementById('resumeClear');
  if (!form || !doc) return;

  var FIELDS = ['rName', 'rEmail', 'rPhone', 'rCity', 'rDegree', 'rCollege', 'rYear', 'rSchool',
    'rSkills', 'rLanguages', 'rExperience', 'rAchievements', 'rAbout'];
  var KEY = 'rk-resume-draft';

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) { n.className = cls; }
    if (text !== undefined) { n.textContent = text; }
    return n;
  }

  function val(id) {
    var f = document.getElementById(id);
    return f ? f.value.trim() : '';
  }

  function lines(id) {
    return val(id).split('\n').map(function (s) { return s.trim(); }).filter(function (s) { return s.length; });
  }

  function say(msg) {
    if (!statusEl) return;
    statusEl.textContent = msg;
    /* The status element is a live region, so a screen reader reads it.
       The spoken-feedback setting is handled by script.js. */
    if (typeof window.rkSpeak === 'function') { window.rkSpeak(msg); }
  }

  function addSection(title, node) {
    doc.appendChild(el('h3', null, title));
    doc.appendChild(node);
  }

  function build() {
    while (doc.firstChild) { doc.removeChild(doc.firstChild); }
    var name = val('rName');
    if (!name) {
      say(T.needName);
      var nf = document.getElementById('rName');
      if (nf) { nf.focus(); }
      return 0;
    }

    var head = el('header');
    head.appendChild(el('h2', null, name));
    var contact = [val('rCity'), val('rEmail'), val('rPhone')].filter(function (s) { return s.length; }).join(' \u00b7 ');
    if (contact) { head.appendChild(el('p', 'resume-contact', contact)); }
    doc.appendChild(head);

    var sections = 0;

    if (val('rAbout')) {
      addSection(T.about, el('p', null, val('rAbout')));
      sections++;
    }

    var edu = [];
    var degree = val('rDegree'), college = val('rCollege'), year = val('rYear');
    if (degree || college || year) {
      edu.push([degree, college, year].filter(function (s) { return s.length; }).join(', '));
    }
    if (val('rSchool')) { edu.push(val('rSchool')); }
    if (edu.length) {
      var ul = el('ul');
      edu.forEach(function (t) { ul.appendChild(el('li', null, t)); });
      addSection(T.education, ul);
      sections++;
    }

    var skills = lines('rSkills');
    if (skills.length) {
      var sul = el('ul');
      skills.forEach(function (t) { sul.appendChild(el('li', null, t)); });
      addSection(T.skills, sul);
      sections++;
    }

    if (val('rLanguages')) {
      addSection(T.languages, el('p', null, val('rLanguages')));
      sections++;
    }

    var exp = lines('rExperience');
    if (exp.length) {
      var eul = el('ul');
      exp.forEach(function (t) { eul.appendChild(el('li', null, t)); });
      addSection(T.experience, eul);
      sections++;
    }

    var ach = lines('rAchievements');
    if (ach.length) {
      var aul = el('ul');
      ach.forEach(function (t) { aul.appendChild(el('li', null, t)); });
      addSection(T.achievements, aul);
      sections++;
    }

    say(T.ready.replace('%d', String(sections)));
    return sections;
  }

  function save() {
    try {
      var data = {};
      FIELDS.forEach(function (id) { data[id] = val(id); });
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch (e) {}
  }

  function restore() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return false;
      var data = JSON.parse(raw);
      var any = false;
      FIELDS.forEach(function (id) {
        if (typeof data[id] === 'string' && data[id].length) {
          var f = document.getElementById(id);
          if (f) { f.value = data[id]; any = true; }
        }
      });
      if (any) { build(); say(T.restored); }
      return any;
    } catch (e) { return false; }
  }

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    build();
  });

  form.addEventListener('input', save);

  if (printBtn) {
    printBtn.addEventListener('click', function () {
      var has = doc.querySelector('h2');
      if (!has) { build(); }
      if (!doc.querySelector('h2')) { say(T.nothing); return; }
      window.print();
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', function () {
      form.reset();
      while (doc.firstChild) { doc.removeChild(doc.firstChild); }
      try { localStorage.removeItem(KEY); } catch (e) {}
      say(T.cleared);
      var nf = document.getElementById('rName');
      if (nf) { nf.focus(); }
    });
  }

  restore();
})();
