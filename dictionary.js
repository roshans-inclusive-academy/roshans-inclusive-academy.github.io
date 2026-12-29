/* =========================================================
   Raushan Kumar — the dictionary page
   ---------------------------------------------------------
   This file shows the words on dictionary.html and
   dictionary-hi.html. You do not need to change it to add words.
   The words come from words-data.js, which is made from the
   Google Sheet. WORDS-HOW-TO.txt says how to make it again.

   The page shows 25 words at a time, so it stays quick on a
   cheap phone however long the list grows. It reads the page
   language from <html lang>.
   ========================================================= */
(function () {
  'use strict';

  var LANG = (document.documentElement.lang || 'en').toLowerCase().indexOf('hi') === 0 ? 'hi' : 'en';
  var PAGE_SIZE = 25;

  var T = {
    en: {
      allClasses: 'All word classes',
      classLabel: 'Word class:',
      allSubjects: 'All subjects',
      subjectLabel: 'Subject:',
      allGrades: 'All classes',
      gradeLabel: 'Class:',
      meaningLabel: 'Hindi meaning:',
      exampleLabel: 'Example:',
      all: 'All',
      letterLabel: 'Words starting with %s',
      countAll: 'Showing {from} to {to} of {total} words.',
      countFiltered: 'Showing {from} to {to} of {found} words that match, out of {total}.',
      countOne: 'Showing the one word that matches, out of {total}.',
      page: 'Page {page} of {pages}.',
      zero: 'No word matches that. Try fewer letters, or press Clear.',
      prev: 'Previous page',
      next: 'Next page',
      loadError: 'The words could not be loaded. Open the file words-data.js and look for a typing mistake, such as a missing quote or comma.',
      empty: 'The word list is empty.',
      loading: 'Loading the words…'
    },
    hi: {
      allClasses: 'सभी शब्द भेद',
      classLabel: 'शब्द भेद:',
      allSubjects: 'सभी विषय',
      subjectLabel: 'विषय:',
      allGrades: 'सभी कक्षाएँ',
      gradeLabel: 'कक्षा:',
      meaningLabel: 'हिंदी अर्थ:',
      exampleLabel: 'उदाहरण:',
      all: 'सभी',
      letterLabel: '%s से शुरू होने वाले शब्द',
      countAll: '{total} शब्दों में से {from} से {to} दिख रहे हैं।',
      countFiltered: '{total} में से {found} शब्द मिले; उनमें से {from} से {to} दिख रहे हैं।',
      countOne: '{total} में से एक ही शब्द मिला।',
      page: 'पेज {page} / {pages}।',
      zero: 'कोई शब्द नहीं मिला। कम अक्षर लिखकर देखिए, या साफ़ कीजिए दबाइए।',
      prev: 'पिछला पेज',
      next: 'अगला पेज',
      loadError: 'शब्द नहीं खुल सके। words-data.js फ़ाइल खोलकर देखिए: कहीं कोई उद्धरण चिह्न या कॉमा छूट गया होगा।',
      empty: 'शब्दों की सूची ख़ाली है।',
      loading: 'शब्द खुल रहे हैं…'
    }
  }[LANG];

  var form = document.getElementById('dictForm');
  var input = document.getElementById('dictQuery');
  var clearBtn = document.getElementById('dictClear');
  var azBox = document.getElementById('dictAz');
  var classSelect = document.getElementById('dictClass');
  var subjectSelect = document.getElementById('dictSubject');
  var subjectField = document.getElementById('dictSubjectField');
  var gradeSelect = document.getElementById('dictGrade');
  var gradeField = document.getElementById('dictGradeField');
  var countEl = document.getElementById('dictCount');
  var listEl = document.getElementById('dictList');
  var prevBtn = document.getElementById('dictPrev');
  var nextBtn = document.getElementById('dictNext');
  var pageEl = document.getElementById('dictPage');
  var titleEl = document.getElementById('wordsTitle');

  if (!listEl) return;

  var META = (typeof WORDS_META === 'object' && WORDS_META) ? WORDS_META : {};
  var WORDS = (typeof window.WORDS !== 'undefined' && Array.isArray(window.WORDS)) ? window.WORDS : null;

  var state = { q: '', letter: '', wordClass: '', subject: '', grade: '', page: 0 };
  var index = [];
  var results = [];
  var timer = null;

  function format(text, values) {
    return String(text).replace(/\{(\w+)\}/g, function (all, key) {
      return values[key] !== undefined ? values[key] : all;
    });
  }

  function number(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function norm(text) {
    var value = (text === undefined || text === null) ? '' : String(text);
    if (value.normalize) value = value.normalize('NFC');
    return value.toLowerCase();
  }

  function note(text) {
    listEl.textContent = '';
    var item = document.createElement('li');
    item.className = 'word-note';
    item.textContent = text;
    listEl.appendChild(item);
  }

  /* One line of an entry: a bold label, then the value. */
  function line(label, value, lang) {
    var p = document.createElement('p');
    var name = document.createElement('span');
    name.className = 'label';
    name.textContent = label;
    p.appendChild(name);
    p.appendChild(document.createTextNode(' '));
    var text = document.createElement('span');
    if (lang) text.setAttribute('lang', lang);
    text.textContent = value;
    p.appendChild(text);
    return p;
  }

  function entryNode(row) {
    var item = document.createElement('li');
    item.className = 'word-entry';

    var heading = document.createElement('h3');
    heading.className = 'word';
    heading.setAttribute('lang', 'en');
    heading.textContent = row[0];
    item.appendChild(heading);

    item.appendChild(line(T.meaningLabel, row[1], 'hi'));

    var wordClass = row[2] >= 0 && META.wordClasses ? META.wordClasses[row[2]] : '';
    if (wordClass) item.appendChild(line(T.classLabel, wordClass, 'hi'));

    if (row[5]) item.appendChild(line(T.exampleLabel, row[5], 'en'));

    return item;
  }

  /* Build the search index once: the word and the meaning, folded to
     lower case, so typing is quick however long the list gets. */
  function buildIndex() {
    index = WORDS.map(function (row) {
      return { row: row, word: norm(row[0]), meaning: norm(row[1]) };
    });
  }

  function filterActive() {
    return state.q.trim() !== '' || state.letter !== '' ||
      state.wordClass !== '' || state.subject !== '' || state.grade !== '';
  }

  function run() {
    var q = norm(state.q.trim());
    var found = [];

    for (var i = 0; i < index.length; i += 1) {
      var item = index[i];
      var row = item.row;

      if (state.letter && item.word.charAt(0) !== state.letter) continue;
      if (state.wordClass !== '' && row[2] !== state.wordClass) continue;
      if (state.subject !== '' && row[3] !== state.subject) continue;
      if (state.grade !== '' && row[6] !== state.grade) continue;

      if (q) {
        var score = -1;
        if (item.word.indexOf(q) === 0) score = 0;
        else if (item.word.indexOf(q) > -1) score = 1;
        else if (item.meaning.indexOf(q) > -1) score = 2;
        if (score < 0) continue;
        found.push({ row: row, score: score });
      } else {
        found.push({ row: row, score: 0 });
      }
    }

    /* A word that starts with what was typed comes first, then a word
       that contains it, then a meaning that contains it. The list is
       already A to Z, and sorting is stable, so each group stays A to Z. */
    if (q) {
      found.sort(function (a, b) { return a.score - b.score; });
    }

    results = found.map(function (item) { return item.row; });
  }

  function render(moveFocus) {
    if (!WORDS) {
      note(T.loadError);
      if (countEl) countEl.textContent = T.loadError;
      return;
    }

    var total = results.length;
    var pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    if (state.page > pages - 1) state.page = pages - 1;
    if (state.page < 0) state.page = 0;

    var from = total ? state.page * PAGE_SIZE + 1 : 0;
    var to = Math.min(total, (state.page + 1) * PAGE_SIZE);

    var fragment = document.createDocumentFragment();
    for (var i = from ? from - 1 : 0; i < to; i += 1) {
      fragment.appendChild(entryNode(results[i]));
    }

    listEl.textContent = '';
    if (!total) {
      note(T.zero);
    } else {
      listEl.appendChild(fragment);
    }

    if (countEl) {
      var text;
      if (!total) {
        text = T.zero;
      } else if (total === 1) {
        text = format(T.countOne, { total: number(META.count || (WORDS ? WORDS.length : 0)) });
      } else {
        text = format(filterActive() ? T.countFiltered : T.countAll, {
          from: number(from),
          to: number(to),
          found: number(total),
          total: number(META.count || (WORDS ? WORDS.length : 0))
        });
        if (pages > 1) text += ' ' + format(T.page, { page: number(state.page + 1), pages: number(pages) });
      }
      countEl.textContent = text;
    }

    if (pageEl) {
      pageEl.textContent = total && pages > 1
        ? format(T.page, { page: number(state.page + 1), pages: number(pages) })
        : '';
    }
    if (prevBtn) prevBtn.disabled = state.page <= 0 || !total;
    if (nextBtn) nextBtn.disabled = state.page >= pages - 1 || !total;

    if (moveFocus && titleEl) titleEl.focus();
  }

  function update(moveFocus) {
    run();
    render(moveFocus);
  }

  function letterButtons() {
    if (!azBox) return;
    var letters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
      'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z'];
    var list = document.createElement('ul');
    list.className = 'az-list';

    var all = document.createElement('li');
    var allBtn = document.createElement('button');
    allBtn.type = 'button';
    allBtn.className = 'az-btn';
    allBtn.setAttribute('data-letter', '');
    allBtn.textContent = T.all;
    allBtn.setAttribute('aria-pressed', 'true');
    all.appendChild(allBtn);
    list.appendChild(all);

    letters.forEach(function (letter) {
      var item = document.createElement('li');
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'az-btn';
      button.setAttribute('data-letter', letter.toLowerCase());
      button.setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-label', T.letterLabel.replace('%s', letter));
      button.textContent = letter;
      item.appendChild(button);
      list.appendChild(item);
    });

    azBox.appendChild(list);
  }

  function markLetter() {
    if (!azBox) return;
    Array.prototype.forEach.call(azBox.querySelectorAll('.az-btn'), function (button) {
      button.setAttribute('aria-pressed', button.getAttribute('data-letter') === state.letter ? 'true' : 'false');
    });
  }

  function fillSelect(select, values, allLabel, onPick) {
    if (!select) return;
    select.textContent = '';
    var first = document.createElement('option');
    first.value = '';
    first.textContent = allLabel;
    select.appendChild(first);

    values.forEach(function (value, position) {
      var option = document.createElement('option');
      option.value = String(position);
      option.textContent = value;
      option.setAttribute('lang', 'hi');
      select.appendChild(option);
    });

    select.addEventListener('change', function () {
      onPick(select.value === '' ? '' : Number(select.value));
      state.page = 0;
      update(false);
    });
  }

  function start() {
    if (!WORDS) {
      render(false);
      return;
    }
    if (!WORDS.length) {
      note(T.empty);
      if (countEl) countEl.textContent = T.empty;
      return;
    }

    buildIndex();
    letterButtons();

    fillSelect(classSelect, META.wordClasses || [], T.allClasses, function (value) {
      state.wordClass = value;
    });

    if (META.subjects && META.subjects.length > 1) {
      if (subjectField) subjectField.hidden = false;
      fillSelect(subjectSelect, META.subjects, T.allSubjects, function (value) {
        state.subject = value;
      });
    }

    if (META.grades && META.grades.length) {
      if (gradeField) gradeField.hidden = false;
      fillSelect(gradeSelect, META.grades, T.allGrades, function (value) {
        state.grade = value;
      });
    }

    if (azBox) {
      azBox.addEventListener('click', function (event) {
        var button = event.target;
        while (button && button !== azBox && !button.classList.contains('az-btn')) {
          button = button.parentNode;
        }
        if (!button || button === azBox) return;
        state.letter = button.getAttribute('data-letter') || '';
        state.page = 0;
        markLetter();
        update(true);
      });
    }

    if (input) {
      input.addEventListener('input', function () {
        state.q = input.value;
        state.page = 0;
        window.clearTimeout(timer);
        timer = window.setTimeout(function () { update(false); }, 250);
      });
    }

    if (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        window.clearTimeout(timer);
        state.q = input ? input.value : '';
        state.page = 0;
        update(false);
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        window.clearTimeout(timer);
        state.q = '';
        state.letter = '';
        state.wordClass = '';
        state.subject = '';
        state.grade = '';
        state.page = 0;
        if (input) input.value = '';
        if (classSelect) classSelect.value = '';
        if (subjectSelect) subjectSelect.value = '';
        if (gradeSelect) gradeSelect.value = '';
        markLetter();
        update(false);
        if (input) input.focus();
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        if (state.page > 0) {
          state.page -= 1;
          update(true);
        }
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        state.page += 1;
        update(true);
      });
    }

    update(false);
  }

  try {
    start();
  } catch (error) {
    note(T.loadError);
    if (countEl) countEl.textContent = T.loadError;
  }
})();
