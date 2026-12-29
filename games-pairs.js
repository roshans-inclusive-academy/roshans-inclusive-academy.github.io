/* =========================================================
   games-pairs.js — Memory pairs: turn up two cards and find
   the matching shape. Loaded only on pairs.html and
   pairs-hi.html.

   The same game for both kinds of player:
   - a sighted player sees a card turn over and a shape appear;
   - a player who cannot see it hears every card's number, and
     what is on it, in words;
   - every card is a real button, so a phone works by touch.

   No libraries, no images, no sound, no scores kept.
   ========================================================= */
(function (global) {
"use strict";

  var grid = document.getElementById('pairsGrid');
  if (!grid) { return; }

  var LANG = (document.documentElement.lang || 'en').toLowerCase().indexOf('hi') === 0 ? 'hi' : 'en';
  function hi() { return LANG === 'hi'; }

  /* Eight shapes. Every pair has its own shape, not only its own colour,
     so the game is just as clear without seeing colour. */
  var SHAPES = [
    { shape: 'circle', colour: '#b3261e', en: 'red circle', hi: 'लाल वृत्त' },
    { shape: 'square', colour: '#0b4a83', en: 'blue square', hi: 'नीला वर्ग' },
    { shape: 'triangle', colour: '#1e6b34', en: 'green triangle', hi: 'हरा त्रिकोण' },
    { shape: 'star', colour: '#8a6d00', en: 'yellow star', hi: 'पीला तारा' },
    { shape: 'diamond', colour: '#5b2d8e', en: 'purple diamond', hi: 'बैंगनी हीरा' },
    { shape: 'heart', colour: '#a8420a', en: 'orange heart', hi: 'नारंगी दिल' },
    { shape: 'ring', colour: '#14181f', en: 'black ring', hi: 'काला छल्ला' },
    { shape: 'oval', colour: '#0f6b6b', en: 'teal oval', hi: 'हरे रंग का अंडाकार' }
  ];

  var cards = [];
  var open = [];
  var matched = [];
  var moves = 0;
  var busy = false;
  var over = false;
  var buttons = [];
  var messageEl = document.getElementById('pairsMessage');
  var countEl = document.getElementById('pairsCount');
  var timer = null;

  function say(text) {
    if (messageEl) { messageEl.textContent = text; }
    if (typeof global.rkAnnounce === 'function') { global.rkAnnounce(text); return; }
    var live = document.getElementById('status');
    if (live) { live.textContent = text; }
  }

  function nameOf(card) { return hi() ? card.hi : card.en; }

  function shuffled() {
    var deck = [], i, j, swap;
    for (i = 0; i < SHAPES.length; i += 1) {
      deck.push(SHAPES[i]);
      deck.push(SHAPES[i]);
    }
    for (i = deck.length - 1; i > 0; i -= 1) {
      j = Math.floor(Math.random() * (i + 1));
      swap = deck[i];
      deck[i] = deck[j];
      deck[j] = swap;
    }
    return deck;
  }

  function label(i) {
    var card = cards[i];
    var n = i + 1;
    if (matched.indexOf(i) > -1) {
      return hi() ? ('कार्ड ' + n + ', ' + nameOf(card) + ', जोड़ा मिल गया') : ('Card ' + n + ', ' + nameOf(card) + ', matched');
    }
    if (open.indexOf(i) > -1) {
      return hi() ? ('कार्ड ' + n + ', ' + nameOf(card) + ', खुला हुआ') : ('Card ' + n + ', ' + nameOf(card) + ', face up');
    }
    return hi() ? ('कार्ड ' + n + ', पलटा हुआ') : ('Card ' + n + ', face down');
  }

  function render() {
    var i, btn, card, face, shape, text;
    for (i = 0; i < cards.length; i += 1) {
      btn = buttons[i];
      card = cards[i];
      btn.textContent = '';
      btn.className = 'mcard';
      btn.setAttribute('aria-label', label(i));
      if (matched.indexOf(i) > -1) { btn.className += ' matched'; }
      if (open.indexOf(i) > -1 || matched.indexOf(i) > -1) {
        btn.className += ' flipped';
        shape = document.createElement('span');
        shape.className = 'shape ' + card.shape;
        shape.style.color = card.colour;
        shape.setAttribute('aria-hidden', 'true');
        btn.appendChild(shape);
        text = document.createElement('span');
        text.className = 'face';
        text.setAttribute('aria-hidden', 'true');
        text.textContent = nameOf(card);
        btn.appendChild(text);
      } else {
        text = document.createElement('span');
        text.className = 'back';
        text.setAttribute('aria-hidden', 'true');
        text.textContent = '?';
        btn.appendChild(text);
      }
    }
    if (countEl) {
      countEl.textContent = hi()
        ? ('8 में से ' + matched.length / 2 + ' जोड़े मिले, ' + moves + ' बार कोशिश में।')
        : (matched.length / 2 + ' of 8 pairs found, in ' + moves + (moves === 1 ? ' try.' : ' tries.'));
    }
  }

  function winText() {
    return hi()
      ? ('सारे आठ जोड़े मिल गए, ' + moves + ' बार में। बहुत बढ़िया। नया खेल शुरू करने के लिए N दबाइए।')
      : ('All eight pairs found, in ' + moves + ' tries. Well done. Press N to start a new game.');
  }

  function flip(i) {
    if (over) { say(winText()); return; }
    if (busy) { return; }
    if (matched.indexOf(i) > -1) {
      say(hi() ? 'यह जोड़ा तो मिल गया है।' : 'That pair is already found.');
      return;
    }
    if (open.indexOf(i) > -1) {
      say(hi() ? 'यह कार्ड पहले से खुला है। दूसरा कार्ड चुनिए।' : 'That card is already face up. Choose another one.');
      return;
    }

    open.push(i);
    render();

    if (open.length === 1) {
      say(hi()
        ? ('कार्ड ' + (i + 1) + ': ' + nameOf(cards[i]) + '। अब दूसरा कार्ड चुनिए।')
        : ('Card ' + (i + 1) + ': ' + nameOf(cards[i]) + '. Now choose a second card.'));
      return;
    }

    moves += 1;
    var a = open[0], b = open[1];

    if (cards[a].shape === cards[b].shape) {
      matched.push(a, b);
      open = [];
      render();
      if (matched.length === cards.length) {
        over = true;
        say(hi()
          ? ('कार्ड ' + (a + 1) + ' और ' + (b + 1) + ': ' + nameOf(cards[a]) + '। जोड़ा मिल गया। ' + winText())
          : ('Card ' + (a + 1) + ' and card ' + (b + 1) + ': ' + nameOf(cards[a]) + '. A pair. ' + winText()));
        return;
      }
      say(hi()
        ? ('कार्ड ' + (a + 1) + ' और ' + (b + 1) + ': ' + nameOf(cards[a]) + '। जोड़ा मिल गया।')
        : ('Card ' + (a + 1) + ' and card ' + (b + 1) + ': ' + nameOf(cards[a]) + '. A pair.'));
      return;
    }

    busy = true;
    say(hi()
      ? ('कार्ड ' + (a + 1) + ': ' + nameOf(cards[a]) + '। कार्ड ' + (b + 1) + ': ' + nameOf(cards[b]) + '। जोड़ा नहीं मिला, दोनों फिर पलट जाएँगे।')
      : ('Card ' + (a + 1) + ': ' + nameOf(cards[a]) + '. Card ' + (b + 1) + ': ' + nameOf(cards[b]) + '. Not a pair. Both turn back down.'));
    timer = global.setTimeout(function () {
      open = [];
      busy = false;
      render();
      say(hi()
        ? ('दोनों कार्ड पलट गए। ' + (matched.length / 2) + ' जोड़े मिल चुके हैं। अगला कार्ड चुनिए।')
        : ('Both cards are face down again. ' + (matched.length / 2) + ' pairs found so far. Choose your next card.'));
    }, 1300);
  }

  function status() {
    if (over) { say(winText()); return; }
    say(hi()
      ? ('8 में से ' + (matched.length / 2) + ' जोड़े मिले, ' + moves + ' बार कोशिश में। ' + (open.length ? 'एक कार्ड खुला है, दूसरा चुनिए।' : 'कार्ड चुनिए।'))
      : ((matched.length / 2) + ' of 8 pairs found, in ' + moves + ' tries. ' + (open.length ? 'One card is face up; choose a second.' : 'Choose a card.')));
  }

  function newGame() {
    global.clearTimeout(timer);
    cards = shuffled();
    open = [];
    matched = [];
    moves = 0;
    busy = false;
    over = false;
    render();
    say(hi()
      ? 'नया खेल। सोलह कार्ड पलटे हुए हैं। कार्ड 1 से 16 तक, Tab से चलिए और Enter से पलटिए।'
      : 'New game. Sixteen cards are face down, numbered 1 to 16. Move with Tab and press Enter to turn one over.');
  }

  function build() {
    var i, btn;
    for (i = 0; i < 16; i += 1) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mcard';
      btn.setAttribute('data-card', String(i));
      btn.addEventListener('click', function (event) {
        var node = event.currentTarget;
        flip(Number(node.getAttribute('data-card')));
      });
      grid.appendChild(btn);
      buttons.push(btn);
    }

    /* Arrow keys move between the cards, the way a grid should.
       Tab still works, and so does a finger. */
    grid.addEventListener('keydown', function (e) {
      var i = buttons.indexOf(document.activeElement);
      if (i === -1) { return; }
      var cols = 4;
      var next = -1;
      if (e.key === 'ArrowRight') { next = i + 1; }
      else if (e.key === 'ArrowLeft') { next = i - 1; }
      else if (e.key === 'ArrowDown') { next = i + cols; }
      else if (e.key === 'ArrowUp') { next = i - cols; }
      else if (e.key === 'Home') { next = 0; }
      else if (e.key === 'End') { next = buttons.length - 1; }
      else if (e.key === 'n' || e.key === 'N') { e.preventDefault(); newGame(); return; }
      else if (e.key === 's' || e.key === 'S') { e.preventDefault(); status(); return; }
      if (next < 0 || next >= buttons.length) { return; }
      e.preventDefault();
      buttons[next].focus();
    });
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-pairs]'), function (btn) {
    btn.addEventListener('click', function () {
      var action = btn.getAttribute('data-pairs');
      if (action === 'status') { status(); }
      else if (action === 'new') { newGame(); }
    });
  });

  build();
  cards = shuffled();
  render();
})(typeof window !== 'undefined' ? window : this);
