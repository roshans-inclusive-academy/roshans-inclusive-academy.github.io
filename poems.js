/* =========================================================
   Raushan Kumar — shows the poems on poems.html and poems-hi.html
   ---------------------------------------------------------
   You do not need to change this file to add a poem.
   The poems come from poems-data.js.
   This file builds the list of titles, then one section
   for each poem: a heading, the date, the stanzas, and a
   link back to the list. It reads the page language from
   <html lang>.
   ========================================================= */
(function () {
  'use strict';

  var LANG = (document.documentElement.lang || 'en').toLowerCase().indexOf('hi') === 0 ? 'hi' : 'en';

  var T = {
    en: {
      listHeading: 'Poems on this page',
      listLabel: 'List of poems on this page',
      dateLabel: 'Date: ',
      back: 'Back to the poem list',
      empty: 'There are no poems in the list yet.',
      loadError: 'The poems could not be loaded. Open the file poems-data.js and look for a typing mistake, such as a missing quote or comma.'
    },
    hi: {
      listHeading: 'इस पेज की कविताएँ',
      listLabel: 'इस पेज की कविताओं की सूची',
      dateLabel: 'तारीख़: ',
      back: 'कविताओं की सूची पर वापस',
      empty: 'सूची में अभी कोई कविता नहीं है।',
      loadError: 'कविताएँ नहीं खुल सकीं। poems-data.js फ़ाइल खोलकर देखिए: कहीं कोई उद्धरण चिह्न या कॉमा छूट गया होगा।'
    }
  }[LANG];

  var root = document.getElementById('poemsRoot');
  if (!root) return;

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.appendChild(document.createTextNode(text));
    return node;
  }

  /* Hindi text is marked as Hindi, so a screen reader switches to the right voice. */
  function markLang(node, text) {
    if (/[\u0900-\u097F]/.test(text)) node.setAttribute('lang', 'hi');
    return node;
  }

  function stanzaLines(stanza) {
    if (typeof stanza === 'string') return stanza.split('\n');
    if (Object.prototype.toString.call(stanza) === '[object Array]') return stanza;
    return [];
  }

  function note(text) {
    var p = el('p', 'card poem-note', text);
    root.appendChild(p);
  }

  function buildList(poems) {
    var card = el('section', 'card poem-index');
    card.id = 'poem-list';
    card.tabIndex = -1;
    card.setAttribute('aria-labelledby', 'poemListTitle');

    var heading = el('h2', null, T.listHeading);
    heading.id = 'poemListTitle';
    card.appendChild(heading);

    var nav = el('nav');
    nav.setAttribute('aria-label', T.listLabel);

    var list = el('ol', 'poem-index-list');
    poems.forEach(function (poem, index) {
      var item = el('li');
      var link = el('a', null, poem.title);
      link.href = '#poem-' + (index + 1);
      markLang(link, poem.title);
      item.appendChild(link);
      list.appendChild(item);
    });

    nav.appendChild(list);
    card.appendChild(nav);
    root.appendChild(card);
  }

  function buildPoem(poem, index) {
    var id = 'poem-' + (index + 1);
    var titleId = id + '-title';

    var section = el('section', 'card poem');
    section.id = id;
    section.tabIndex = -1;
    section.setAttribute('aria-labelledby', titleId);

    var heading = el('h2', null, poem.title);
    heading.id = titleId;
    markLang(heading, poem.title);
    section.appendChild(heading);

    /* A poem may carry a subtitle, such as a dedication. It is optional:
       when a poem has none, nothing is added. */
    if (typeof poem.subtitle === 'string' && poem.subtitle.trim() !== '') {
      var subtitle = el('p', 'poem-subtitle', poem.subtitle.trim());
      markLang(subtitle, poem.subtitle);
      section.appendChild(subtitle);
    }

    /* The date is optional. When a poem has no date, or the date is left
       empty, no date line is added at all. */
    var hasDate = typeof poem.date === 'string' && poem.date.trim() !== '';
    if (hasDate) {
      var dateLine = el('p', 'poem-date');
      dateLine.appendChild(el('span', 'date-label', T.dateLabel));
      dateLine.appendChild(markLang(el('span', null, poem.date), poem.date));
      section.appendChild(dateLine);
    }

    var body = el('div', 'poem-text');
    (poem.stanzas || []).forEach(function (stanza) {
      var lines = stanzaLines(stanza);
      if (!lines.length) return;
      var p = el('p', 'stanza');
      lines.forEach(function (line) {
        p.appendChild(el('span', 'poem-line', String(line)));
      });
      markLang(p, lines.join(' '));
      body.appendChild(p);
    });
    section.appendChild(body);

    var backPara = el('p', 'back-link');
    var backLink = el('a', null, T.back);
    backLink.href = '#poem-list';
    backPara.appendChild(backLink);
    section.appendChild(backPara);

    root.appendChild(section);
  }

  try {
    if (typeof POEMS === 'undefined') {
      note(T.loadError);
      return;
    }
    if (!Array.isArray(POEMS)) {
      note(T.loadError);
      return;
    }
    var poems = POEMS.filter(function (poem) {
      return poem && typeof poem.title === 'string' && poem.title.trim() !== '';
    });
    if (!poems.length) {
      note(T.empty);
      return;
    }
    buildList(poems);
    poems.forEach(buildPoem);
  } catch (error) {
    root.textContent = '';
    note(T.loadError);
  }
})();
