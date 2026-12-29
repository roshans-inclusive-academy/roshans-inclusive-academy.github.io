/* =========================================================
   games-snakes.js — Snakes and ladders, for two: you and the
   computer. Loaded only on snakes.html and snakes-hi.html.

   The same game for both kinds of player:
   - a sighted player sees a numbered board, with a ladder
     marked where it starts and a snake marked where it starts;
   - a player who cannot see it hears every roll, every square
     and every snake or ladder in words, and can ask for the
     whole position at any time;
   - everything is a real button, so a phone works by touch.

   No libraries, no images, no sound, no scores kept.
   ========================================================= */
(function (global) {
"use strict";

  var area = document.getElementById('snakeBoard');
  if (!area) { return; }

  var LANG = (document.documentElement.lang || 'en').toLowerCase().indexOf('hi') === 0 ? 'hi' : 'en';
  function hi() { return LANG === 'hi'; }

  /* The usual board: nine ladders and ten snakes. */
  var LADDERS = { 1: 38, 4: 14, 9: 31, 21: 42, 28: 84, 36: 44, 51: 67, 71: 91, 80: 100 };
  var SNAKES = { 16: 6, 47: 26, 49: 11, 56: 53, 62: 19, 64: 60, 87: 24, 93: 73, 95: 75, 98: 78 };
  var LAST = 100;

  var state = { you: 1, comp: 1, turn: 'you', dice: 0, over: false, winner: '' };
  var timer = null;
  var cells = {};
  var messageEl = document.getElementById('snakeMessage');
  var diceEl = document.getElementById('snakeDice');
  var textEl = document.getElementById('snakeTextBoard');

  function say(text) {
    if (messageEl) { messageEl.textContent = text; }
    if (typeof global.rkAnnounce === 'function') { global.rkAnnounce(text); return; }
    var live = document.getElementById('status');
    if (live) { live.textContent = text; }
  }

  function squareText(n) {
    if (LADDERS[n]) {
      return hi() ? (n + ' पर सीढ़ी है, ' + LADDERS[n] + ' तक') : ('square ' + n + ' has a ladder up to ' + LADDERS[n]);
    }
    if (SNAKES[n]) {
      return hi() ? (n + ' पर साँप है, ' + SNAKES[n] + ' तक नीचे') : ('square ' + n + ' has a snake down to ' + SNAKES[n]);
    }
    return hi() ? (n + ' पर कुछ नहीं है') : ('nothing on square ' + n);
  }

  function ladderList() {
    return Object.keys(LADDERS).sort(function (a, b) { return a - b; }).map(function (n) {
      return n + ' \u2192 ' + LADDERS[n];
    }).join(', ');
  }

  function snakeList() {
    return Object.keys(SNAKES).sort(function (a, b) { return a - b; }).map(function (n) {
      return n + ' \u2192 ' + SNAKES[n];
    }).join(', ');
  }

  function buildBoard() {
    var n, row, col, cell, num, hint, pips, i;
    for (n = 1; n <= LAST; n += 1) {
      row = Math.floor((n - 1) / 10);
      col = (n - 1) % 10;
      if (row % 2 === 1) { col = 9 - col; }
      cell = document.createElement('div');
      cell.className = 'sc ' + ((row + col) % 2 === 0 ? 'dark' : 'light');
      if (LADDERS[n]) { cell.className += ' ladder'; }
      if (SNAKES[n]) { cell.className += ' snake'; }
      cell.style.gridColumn = String(col + 1);
      cell.style.gridRow = String(10 - row);
      cell.setAttribute('aria-hidden', 'true');

      num = document.createElement('span');
      num.className = 'num';
      num.textContent = String(n);
      cell.appendChild(num);

      if (LADDERS[n] || SNAKES[n]) {
        hint = document.createElement('span');
        hint.className = 'hint';
        hint.textContent = (LADDERS[n] ? '\u2191' : '\u2193') + String(LADDERS[n] || SNAKES[n]);
        cell.appendChild(hint);
      }

      pips = document.createElement('span');
      pips.className = 'pips';
      cell.appendChild(pips);

      area.appendChild(cell);
      cells[n] = pips;
    }
  }

  function render() {
    var n, i, pip;
    for (n in cells) {
      if (!Object.prototype.hasOwnProperty.call(cells, n)) { continue; }
      cells[n].textContent = '';
    }
    ['you', 'comp'].forEach(function (side) {
      var at = state[side];
      if (!cells[at]) { return; }
      pip = document.createElement('span');
      pip.className = 'pip ' + side;
      cells[at].appendChild(pip);
    });
    if (diceEl) { diceEl.textContent = state.dice ? String(state.dice) : '\u2013'; }
    if (textEl) {
      textEl.textContent = hi()
        ? ('आप खाने ' + state.you + ' पर हैं। कंप्यूटर खाने ' + state.comp + ' पर है।')
        : ('You are on square ' + state.you + '. The computer is on square ' + state.comp + '.');
    }
  }

  function endText() {
    if (!state.over) { return ''; }
    if (state.winner === 'you') {
      return hi() ? 'आप खाने 100 पर पहुँच गए। आप जीत गए। नया खेल शुरू करने के लिए N दबाइए।'
                  : 'You reached square 100. You win. Press N to start a new game.';
    }
    return hi() ? 'कंप्यूटर खाने 100 पर पहुँच गया। कंप्यूटर जीत गया। नया खेल शुरू करने के लिए N दबाइए।'
                : 'The computer reached square 100. The computer wins. Press N to start a new game.';
  }

  function move(side, dice) {
    var from = state[side];
    var to = from + dice;
    var who = side === 'you' ? (hi() ? 'आपने ' : 'You') : (hi() ? 'कंप्यूटर ने ' : 'The computer');
    var text;

    if (to > LAST) {
      text = hi()
        ? (who + ' ' + dice + ' फेंका, पर ' + from + ' से ' + to + ' तक जाने पर 100 पार हो जाता। ' + (side === 'you' ? 'आप' : 'कंप्यूटर') + ' वहीं रहे।')
        : (who + ' rolled ' + dice + ', but ' + from + ' plus ' + dice + ' is past 100, so ' + (side === 'you' ? 'you stay' : 'the computer stays') + ' on ' + from + '.');
      state[side] = from;
      return text;
    }

    state[side] = to;
    if (hi()) {
      text = who + ' ' + dice + ' फेंका और ' + from + ' से ' + to + ' पर पहुँचे।';
    } else {
      text = who + ' rolled ' + dice + ' and moved from ' + from + ' to ' + to + '.';
    }

    if (LADDERS[to]) {
      state[side] = LADDERS[to];
      text += hi() ? (' ' + to + ' पर सीढ़ी मिली। ' + state[side] + ' तक ऊपर।') : (' A ladder on ' + to + '. Up to ' + state[side] + '.');
    } else if (SNAKES[to]) {
      state[side] = SNAKES[to];
      text += hi() ? (' ' + to + ' पर साँप मिला। ' + state[side] + ' तक नीचे।') : (' A snake on ' + to + '. Down to ' + state[side] + '.');
    }

    if (state[side] >= LAST) {
      state.over = true;
      state.winner = side;
    }
    return text;
  }

  function roll() {
    if (state.over) { say(endText()); return; }
    if (state.turn !== 'you') { say(hi() ? 'अभी कंप्यूटर की बारी है।' : "It is the computer's turn."); return; }
    var dice = 1 + Math.floor(Math.random() * 6);
    state.dice = dice;
    var text = move('you', dice);
    render();
    if (state.over) { say(text + ' ' + endText()); return; }
    state.turn = 'comp';
    say(text + ' ' + (hi() ? 'अब कंप्यूटर की बारी।' : "Now the computer's turn."));
    timer = global.setTimeout(computerTurn, 900);
  }

  function computerTurn() {
    if (state.over) { return; }
    var dice = 1 + Math.floor(Math.random() * 6);
    state.dice = dice;
    var text = move('comp', dice);
    render();
    if (state.over) { say(text + ' ' + endText()); return; }
    state.turn = 'you';
    say(text + ' ' + (hi() ? 'अब आपकी बारी। R दबाइए।' : 'Your turn. Press R to roll.'));
  }

  function describe() {
    var text = hi()
      ? ('आप खाने ' + state.you + ' पर हैं। कंप्यूटर खाने ' + state.comp + ' पर है। ')
      : ('You are on square ' + state.you + '. The computer is on square ' + state.comp + '. ');
    text += hi()
      ? ('सीढ़ियाँ: ' + ladderList() + '। साँप: ' + snakeList() + '।')
      : ('Ladders: ' + ladderList() + '. Snakes: ' + snakeList() + '.');
    say(text);
  }

  function status() {
    var text = hi()
      ? ('आप ' + state.you + ' पर, कंप्यूटर ' + state.comp + ' पर। ')
      : ('You are on ' + state.you + ', the computer is on ' + state.comp + '. ');
    if (state.over) { say(text + endText()); return; }
    text += state.turn === 'you'
      ? (hi() ? 'अब आपकी बारी। R दबाकर पासा फेंकिए।' : 'Your turn. Press R to roll the dice.')
      : (hi() ? 'कंप्यूटर की बारी चल रही है।' : "It is the computer's turn.");
    say(text);
  }

  function newGame() {
    global.clearTimeout(timer);
    state = { you: 1, comp: 1, turn: 'you', dice: 0, over: false, winner: '' };
    render();
    say(hi()
      ? 'नया खेल। दोनों खाने 1 पर हैं। आपकी बारी। R दबाकर पासा फेंकिए।'
      : 'New game. Both of you are on square 1. Your turn: press R to roll.');
  }

  var actions = { roll: roll, describe: describe, status: status, new: newGame };

  Array.prototype.forEach.call(document.querySelectorAll('[data-snake]'), function (btn) {
    btn.addEventListener('click', function () {
      var action = actions[btn.getAttribute('data-snake')];
      if (action) { action(); }
    });
  });

  area.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.altKey || e.metaKey) { return; }
    var ch = (typeof e.key === 'string' && e.key.length === 1) ? e.key.toLowerCase() : '';
    if (ch === 'r') { e.preventDefault(); roll(); }
    else if (ch === 'b') { e.preventDefault(); describe(); }
    else if (ch === 's') { e.preventDefault(); status(); }
    else if (ch === 'n') { e.preventDefault(); newGame(); }
  });

  buildBoard();
  render();
})(typeof window !== 'undefined' ? window : this);
