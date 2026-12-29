/* =========================================================
   games-ludo.js — Ludo against the computer, keyboard only.
   Loaded only on ludo.html and ludo-hi.html.
   Two sides, four tokens each. The board is one focusable
   area, and everything is said through the page's single
   polite live region. No libraries, no images, no sound.
   ========================================================= */
(function (global) {
"use strict";

  var boardEl = document.getElementById('ludoBoard');
  if (!boardEl) { return; }

  var LANG = (document.documentElement.lang || 'en').toLowerCase().indexOf('hi') === 0 ? 'hi' : 'en';
  function hi() { return LANG === 'hi'; }

  /* Steps from your own start: 0 to 51 are the shared track,
     52 to 56 are your five home-column squares, 57 is home. */
  var TRACK = 52, HOME_COL = 5, HOME = 57;

  function other(side) { return side === 'you' ? 'comp' : 'you'; }
  function startOf(side) { return side === 'you' ? 0 : 26; }
  function trackSquare(side, steps) { return (startOf(side) + steps) % TRACK; }
  function isSafe(sq) { return sq === 0 || sq === 8 || sq === 26 || sq === 34; }

  var state = {
    tokens: { you: [-1, -1, -1, -1], comp: [-1, -1, -1, -1] },
    turn: 'you',
    dice: 0,
    sixes: 0,
    over: false,
    winner: ''
  };

  /* The 52 squares of the track, in order, as [row, column] on a
     15 by 15 board. Your start is the first, the computer's the 27th,
     and each side turns into its own home column from its own tip. */
  var PATH = [[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[9,6],[10,6],[11,6],[12,6],[13,6],[14,6],
    [14,7],[14,8],[13,8],[12,8],[11,8],[10,8],[9,8],[8,9],[8,10],[8,11],[8,12],[8,13],[8,14],
    [7,14],[6,14],[6,13],[6,12],[6,11],[6,10],[6,9],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8],
    [0,7],[0,6],[1,6],[2,6],[3,6],[4,6],[5,6],[6,5],[6,4],[6,3],[6,2],[6,1],[6,0],[7,0]];

  /* Where a token sits when it is still in the base, and where a finished
     token sits in the middle. */
  var BASE_SLOTS = {
    you: [[11,1],[11,3],[13,1],[13,3]],
    comp: [[1,10],[1,12],[3,10],[3,12]]
  };
  var HOME_SLOTS = { you: [7,6], comp: [7,8] };

  var snapshots = [];
  var selected = 1;
  var timer = null;
  var messageEl = document.getElementById('ludoMessage');
  var diceEl = document.getElementById('ludoDice');
  var youList = document.getElementById('youList');
  var compList = document.getElementById('compList');
  var youItems = [];
  var compItems = [];
  var textEl = document.getElementById('ludoTextBoard');
  var textRows = [];

  function say(text) {
    if (messageEl) { messageEl.textContent = text; }
    if (typeof global.rkAnnounce === 'function') { global.rkAnnounce(text); return; }
    var live = document.getElementById('status');
    if (live) { live.textContent = text; }
  }

  /* ---------- the rules, in code ---------- */
  function legalTokens(s, side, dice) {
    var out = [], i, k;
    for (i = 0; i < 4; i += 1) {
      k = s.tokens[side][i];
      if (k === HOME) { continue; }
      if (k === -1) { if (dice === 6) { out.push(i); } continue; }
      if (k + dice <= HOME) { out.push(i); }
    }
    return out;
  }

  function applyMove(s, side, t, dice) {
    var ev = { capture: [], home: false };
    var k = s.tokens[side][t];
    var to = (k === -1) ? 0 : k + dice;
    s.tokens[side][t] = to;
    if (to <= 51) {
      var sq = trackSquare(side, to);
      if (!isSafe(sq)) {
        var them = other(side), i, ok;
        for (i = 0; i < 4; i += 1) {
          ok = s.tokens[them][i];
          if (ok >= 0 && ok <= 51 && trackSquare(them, ok) === sq) {
            s.tokens[them][i] = -1;
            ev.capture.push(i);
          }
        }
      }
    }
    if (to === HOME) { ev.home = true; }
    if (s.tokens[side][0] === HOME && s.tokens[side][1] === HOME &&
        s.tokens[side][2] === HOME && s.tokens[side][3] === HOME) {
      s.over = true;
      s.winner = side;
    }
    return ev;
  }

  /* A simple opponent: send a token home, take an opponent, come out,
     then move the token that is nearest home. */
  function chooseToken(s, side, dice) {
    var legal = legalTokens(s, side, dice), i, best = -1, bestScore = -1, score, k, to, sq, ev, probe;
    for (i = 0; i < legal.length; i += 1) {
      k = s.tokens[side][legal[i]];
      to = (k === -1) ? 0 : k + dice;
      score = to;
      if (to === HOME) { score += 200; }
      if (to <= 51) {
        sq = trackSquare(side, to);
        if (!isSafe(sq)) {
          probe = other(side);
          for (var j = 0; j < 4; j += 1) {
            var ok = s.tokens[probe][j];
            if (ok >= 0 && ok <= 51 && trackSquare(probe, ok) === sq) { score += 100; }
          }
        }
      }
      if (k === -1) { score += 40; }
      score += Math.random() * 6;
      if (score > bestScore) { bestScore = score; best = legal[i]; }
    }
    return best;
  }

  /* ---------- words ---------- */
  function tokenName(n) { return hi() ? ('मोहरा ' + n) : ('token ' + n); }

  function positionText(side, i) {
    var k = state.tokens[side][i];
    var n = i + 1;
    if (k === -1) {
      return hi() ? (tokenName(n) + ' बेस में है') : (tokenName(n) + ' is in the base');
    }
    if (k === HOME) {
      return hi() ? (tokenName(n) + ' घर पहुँच गया') : (tokenName(n) + ' is home');
    }
    if (k >= 52) {
      var left = HOME - k;
      return hi()
        ? (tokenName(n) + ' होम कॉलम में है, घर से ' + left + ' कदम')
        : (tokenName(n) + ' is in the home column, ' + left + (left === 1 ? ' step' : ' steps') + ' from home');
    }
    return hi()
      ? (tokenName(n) + ' बोर्ड पर है, अपनी शुरुआत से ' + (k + 1) + ' खाने आगे')
      : (tokenName(n) + ' is on the board, ' + (k + 1) + ' squares past its start');
  }

  function positionTextOwned(side, i) {
    var base = positionText(side, i);
    if (hi()) { return (side === 'you' ? 'आपका ' : 'कंप्यूटर का ') + base; }
    return (side === 'you' ? 'Your ' : "The computer's ") + base;
  }

  function listText(side) {
    var out = [], i;
    for (i = 0; i < 4; i += 1) { out.push(positionText(side, i)); }
    return out.join(hi() ? ', ' : '; ');
  }

  function countHome(side) {
    var n = 0, i;
    for (i = 0; i < 4; i += 1) { if (state.tokens[side][i] === HOME) { n += 1; } }
    return n;
  }

  function whoseTurn() {
    if (state.over) { return endText(); }
    return hi() ? 'अब आपकी बारी।' : 'Your turn.';
  }

  function endText() {
    if (!state.over) { return ''; }
    if (state.winner === 'you') {
      return hi() ? 'आपके चारों मोहरे घर पहुँच गए। आप जीत गए। नया खेल शुरू करने के लिए N दबाइए।'
                  : 'All four of your tokens are home. You win. Press N for a new game.';
    }
    return hi() ? 'कंप्यूटर के चारों मोहरे घर पहुँच गए। कंप्यूटर जीत गया। नया खेल शुरू करने के लिए N दबाइए।'
                : 'All four of the computer\'s tokens are home. The computer wins. Press N for a new game.';
  }

  function moveText(side, t, dice, ev) {
    var n = t + 1;
    var who = side === 'you' ? (hi() ? 'आपका' : 'Your') : (hi() ? 'कंप्यूटर का' : "The computer's");
    var out;
    if (ev.home) {
      out = hi()
        ? (who + ' ' + tokenName(n) + ' घर पहुँच गया। अब ' + countHome(side) + ' मोहरे घर में हैं।')
        : (who + ' ' + tokenName(n) + ' reached home. ' + countHome(side) + ' of ' + (side === 'you' ? 'your' : "the computer's") + ' tokens are home.');
    } else if (state.tokens[side][t] <= 51 && state.tokens[side][t] - dice < 0) {
      out = hi()
        ? (who + ' ' + tokenName(n) + ' बेस से निकला और शुरुआत के खाने पर आया।')
        : (who + ' ' + tokenName(n) + ' came out of the base and landed on its start square.');
    } else {
      out = hi()
        ? (who + ' ' + tokenName(n) + ' ' + dice + ' कदम चला।')
        : (who + ' ' + tokenName(n) + ' moved ' + dice + (dice === 1 ? ' step.' : ' steps.'));
    }
    if (ev.capture.length) {
      var names = ev.capture.map(function (i) { return i + 1; }).join(hi() ? ', ' : ', ');
      out += hi()
        ? (' इसने ' + (side === 'you' ? 'कंप्यूटर का ' : 'आपका ') + (ev.capture.length === 1 ? 'मोहरा ' + names : 'मोहरे ' + names) + ' बेस में वापस भेज दिया।')
        : (' It sent ' + (side === 'you' ? "the computer's " : 'your ') + (ev.capture.length === 1 ? 'token ' + names : 'tokens ' + names) + ' back to the base.');
    }
    return out;
  }

  function rollText(dice) {
    return hi() ? ('आपने ' + dice + ' फेंका।') : ('You rolled ' + dice + '.');
  }

  function movesText(side, dice, legal) {
    var parts = legal.map(function (i) { return positionText(side, i); });
    if (hi()) { return 'जा सकते हैं: ' + parts.join(', ') + '।'; }
    return 'You can move ' + parts.join(', or ') + '.';
  }

  function shortPosition(side, i) {
    var k = state.tokens[side][i];
    if (k === -1) { return hi() ? 'बेस में' : 'in the base'; }
    if (k === HOME) { return hi() ? 'घर पहुँच गया' : 'home'; }
    if (k >= 52) {
      return hi() ? ('होम कॉलम, घर से ' + (HOME - k) + ' कदम') : ('home column, ' + (HOME - k) + ' from home');
    }
    return hi() ? ('बोर्ड पर, शुरुआत से ' + (k + 1) + ' आगे') : ('on the board, ' + (k + 1) + ' past the start');
  }

  function clone() { return JSON.parse(JSON.stringify(state)); }

  var visualEl = document.getElementById('ludoBoardVisual');
  var visualCells = {};

  function buildBoardVisual() {
    var r, c, cell, key;
    if (!visualEl) { return; }
    for (r = 0; r < 15; r += 1) {
      for (c = 0; c < 15; c += 1) {
        cell = document.createElement('div');
        cell.className = 'lc blank';
        key = r + ',' + c;
        visualEl.appendChild(cell);
        visualCells[key] = cell;
      }
    }
    PATH.forEach(function (at, index) {
      var el = visualCells[at[0] + ',' + at[1]];
      if (!el) { return; }
      el.className = 'lc path' + (isSafe(index) ? ' safe' : '');
      el.setAttribute('data-square', String(index));
    });
    for (r = 1; r <= 5; r += 1) {
      visualCells['7,' + r].className = 'lc home-you';
      visualCells['7,' + (14 - r)].className = 'lc home-comp';
    }
    for (r = 9; r <= 14; r += 1) {
      for (c = 0; c <= 5; c += 1) { visualCells[r + ',' + c].className = 'lc base-you'; }
    }
    for (r = 0; r <= 5; r += 1) {
      for (c = 9; c <= 14; c += 1) { visualCells[r + ',' + c].className = 'lc base-comp'; }
    }
    for (r = 6; r <= 8; r += 1) {
      for (c = 6; c <= 8; c += 1) { visualCells[r + ',' + c].className = 'lc center'; }
    }
  }

  function tokenCell(side, i) {
    var k = state.tokens[side][i];
    if (k === -1) { return BASE_SLOTS[side][i]; }
    if (k === HOME) { return HOME_SLOTS[side]; }
    if (k >= 52) {
      return side === 'you' ? [7, k - 51] : [7, 13 - (k - 52)];
    }
    return PATH[(startOf(side) + k) % TRACK];
  }

  function renderBoard() {
    var key, cell, side, i, at, tok;
    if (!visualEl) { return; }
    for (key in visualCells) {
      if (!Object.prototype.hasOwnProperty.call(visualCells, key)) { continue; }
      visualCells[key].textContent = '';
    }
    ['you', 'comp'].forEach(function (who) {
      for (i = 0; i < 4; i += 1) {
        at = tokenCell(who, i);
        if (!at) { continue; }
        cell = visualCells[at[0] + ',' + at[1]];
        if (!cell) { continue; }
        tok = document.createElement('span');
        tok.className = 'tok ' + who;
        tok.textContent = String(i + 1);
        cell.appendChild(tok);
      }
    });
  }

  function render() {
    var i, li;
    if (diceEl) { diceEl.textContent = state.dice ? String(state.dice) : '–'; }
    for (i = 0; i < 4; i += 1) {
      li = youItems[i];
      if (li) {
        li.textContent = (hi() ? 'मोहरा ' : 'Token ') + (i + 1) + ': ' + shortPosition('you', i);
        li.className = 'ludo-token' + (selected === i + 1 ? ' sel' : '') + (state.tokens.you[i] === HOME ? ' done' : '');
      }
      li = compItems[i];
      if (li) {
        li.textContent = (hi() ? 'मोहरा ' : 'Token ') + (i + 1) + ': ' + shortPosition('comp', i);
        li.className = 'ludo-token' + (state.tokens.comp[i] === HOME ? ' done' : '');
      }
    }
    for (i = 0; i < 8; i += 1) {
      if (!textRows[i]) { continue; }
      textRows[i].textContent = (i < 4 ? positionTextOwned('you', i) : positionTextOwned('comp', i - 4)) + '.';
    }
    renderBoard();
  }

  function buildTextBoard() {
    var i, p;
    if (!textEl) { return; }
    for (i = 0; i < 8; i += 1) {
      p = document.createElement('p');
      textEl.appendChild(p);
      textRows.push(p);
    }
  }

  function buildLists() {
    var i, li;
    for (i = 0; i < 4; i += 1) {
      li = document.createElement('li');
      li.className = 'ludo-token';
      youList.appendChild(li);
      youItems.push(li);
      li = document.createElement('li');
      li.className = 'ludo-token';
      compList.appendChild(li);
      compItems.push(li);
    }
  }

  /* ---------- the turn loop ---------- */
  function startYourTurn(prefix) {
    snapshots.push(clone());
    if (snapshots.length > 12) { snapshots.shift(); }
    state.turn = 'you';
    state.dice = 0;
    state.sixes = 0;
    render();
    say(prefix + (hi() ? ' अब आपकी बारी। पासा फेंकने के लिए R दबाइए।'
                       : ' Your turn. Press R to roll the dice.'));
  }

  function afterMove(side, dice, text) {
    if (state.over) { say(text + ' ' + endText()); return; }
    if (dice === 6) {
      if (side === 'you') {
        say(text + (hi() ? ' छक्का पड़ा, इसलिए आप फिर फेंकेंगे। R दबाइए।'
                         : ' A six, so you roll again. Press R.'));
      } else {
        say(text + (hi() ? ' छक्का पड़ा, इसलिए कंप्यूटर फिर फेंकेगा।'
                         : ' A six, so the computer rolls again.'));
        timer = global.setTimeout(computerTurn, 900);
      }
      return;
    }
    if (side === 'you') {
      state.turn = 'comp';
      state.sixes = 0;
      say(text + (hi() ? ' अब कंप्यूटर की बारी।' : " Now the computer's turn."));
      timer = global.setTimeout(computerTurn, 900);
      return;
    }
    startYourTurn(text);
  }

  function computerTurn() {
    timer = null;
    if (state.over) { return; }
    state.turn = 'comp';
    var dice = 1 + Math.floor(Math.random() * 6);
    state.dice = dice;
    if (dice === 6) { state.sixes += 1; } else { state.sixes = 0; }
    render();
    var roll = hi() ? ('कंप्यूटर ने ' + dice + ' फेंका।') : ('The computer rolled ' + dice + '.');
    if (state.sixes === 3) {
      state.dice = 0;
      state.sixes = 0;
      startYourTurn(roll + (hi() ? ' यह लगातार तीसरा छक्का है, इसलिए उसकी बारी खत्म।'
                                  : ' That is three sixes in a row, so its turn ends.'));
      return;
    }
    var legal = legalTokens(state, 'comp', dice);
    if (!legal.length) {
      state.dice = 0;
      state.sixes = 0;
      startYourTurn(roll + (hi() ? ' उसके लिए कोई चाल नहीं बनी।' : ' It has no move.'));
      return;
    }
    var t = chooseToken(state, 'comp', dice);
    var ev = applyMove(state, 'comp', t, dice);
    state.dice = 0;
    render();
    afterMove('comp', dice, roll + ' ' + moveText('comp', t, dice, ev));
  }

  function roll() {
    if (state.over) { say(endText()); return; }
    if (state.turn !== 'you') { say(hi() ? 'अभी कंप्यूटर की बारी है।' : "It is the computer's turn."); return; }
    if (state.dice) { say(hi() ? 'पहले अपनी चाल चलिए, फिर फेंकिए।' : 'Play the move you already have, then roll again.'); return; }
    var dice = 1 + Math.floor(Math.random() * 6);
    state.dice = dice;
    if (dice === 6) { state.sixes += 1; } else { state.sixes = 0; }
    render();
    if (state.sixes === 3) {
      state.dice = 0;
      state.sixes = 0;
      say(rollText(dice) + (hi() ? ' यह लगातार तीसरा छक्का है, इसलिए आपकी बारी खत्म। अब कंप्यूटर की बारी।'
                                  : ' That is three sixes in a row, so your turn ends. Now the computer plays.'));
      state.turn = 'comp';
      timer = global.setTimeout(computerTurn, 900);
      return;
    }
    var legal = legalTokens(state, 'you', dice);
    if (!legal.length) {
      state.dice = 0;
      say(rollText(dice) + (hi() ? ' इस पासे से कोई चाल नहीं बनती, इसलिए बारी आगे बढ़ती है। अब कंप्यूटर की बारी।'
                                  : ' No move is possible with that, so your turn passes. Now the computer plays.'));
      state.turn = 'comp';
      timer = global.setTimeout(computerTurn, 900);
      return;
    }
    if (legal.length === 1) {
      say(rollText(dice) + (hi() ? ' सिर्फ़ एक चाल बनती है: ' : ' There is only one move: ') +
        positionText('you', legal[0]) + (hi() ? '।' : '.'));
      timer = global.setTimeout(function () { playToken(legal[0] + 1); }, 600);
      return;
    }
    selected = legal[0] + 1;
    render();
    say(rollText(dice) + ' ' + movesText('you', dice, legal) +
      (hi() ? ' नंबर दबाकर मोहरा चुनिए, फिर Enter।' : ' Press a number to choose a token, then Enter.'));
  }

  function playToken(n) {
    if (state.over) { say(endText()); return; }
    if (state.turn !== 'you') { say(hi() ? 'अभी कंप्यूटर की बारी है।' : "It is the computer's turn."); return; }
    if (!state.dice) { say(hi() ? 'पहले पासा फेंकिए, R दबाकर।' : 'Roll the dice first, with R.'); return; }
    var idx = n - 1;
    var legal = legalTokens(state, 'you', state.dice);
    if (legal.indexOf(idx) === -1) {
      say(positionText('you', idx) + (hi() ? ' इस पासे से यह नहीं चल सकता। जो चल सकते हैं: '
                                          : ' That token cannot move with this roll. These can: ') +
        legal.map(function (i) { return positionText('you', i); }).join(hi() ? ', ' : '; ') + (hi() ? '।' : '.'));
      return;
    }
    var dice = state.dice;
    var ev = applyMove(state, 'you', idx, dice);
    state.dice = 0;
    selected = idx + 1;
    render();
    afterMove('you', dice, moveText('you', idx, dice, ev));
  }

  function selectToken(n) {
    if (n < 1 || n > 4) { return; }
    selected = n;
    render();
    var text = positionText('you', n - 1);
    if (state.over) { say(text + '. ' + endText()); return; }
    if (state.turn !== 'you') { say(text + (hi() ? '। अभी कंप्यूटर की बारी है।' : ". It is the computer's turn.")); return; }
    if (!state.dice) { say(text + (hi() ? '। पहले R दबाकर पासा फेंकिए।' : '. Press R to roll the dice first.')); return; }
    var legal = legalTokens(state, 'you', state.dice);
    if (legal.indexOf(n - 1) === -1) {
      say(text + (hi() ? '। इस पासे से यह नहीं चल सकता।' : '. That token cannot move with this roll.'));
      return;
    }
    say(text + (hi() ? '। चलाने के लिए Enter दबाइए।' : '. Press Enter to move it.'));
  }

  function undoMove() {
    if (timer) { global.clearTimeout(timer); timer = null; }
    if (!snapshots.length) {
      say(hi() ? 'वापस लेने के लिए कुछ नहीं है।' : 'There is nothing to undo yet.');
      return;
    }
    var snap = snapshots.pop();
    state.tokens = snap.tokens;
    state.over = snap.over;
    state.winner = snap.winner;
    state.turn = 'you';
    state.dice = 0;
    state.sixes = 0;
    selected = 1;
    render();
    say(hi() ? 'आपकी पिछली बारी वापस ली गई। अब आपकी बारी। पासा फेंकने के लिए R दबाइए।'
             : 'Your last turn has been taken back. Your turn. Press R to roll the dice.');
  }

  function newGame() {
    if (timer) { global.clearTimeout(timer); timer = null; }
    state = {
      tokens: { you: [-1, -1, -1, -1], comp: [-1, -1, -1, -1] },
      turn: 'you',
      dice: 0,
      sixes: 0,
      over: false,
      winner: ''
    };
    snapshots = [];
    selected = 1;
    render();
    snapshots.push(clone());
    say(hi() ? 'नया खेल। आप पहले फेंकेंगे। पासा फेंकने के लिए R दबाइए।'
             : 'New game. You roll first. Press R to roll the dice.');
  }

  /* If the computer is about to move, a description the player asked for
     gets the room to be read first. */
  function deferComputer() {
    if (timer && state.turn === 'comp') {
      global.clearTimeout(timer);
      timer = global.setTimeout(computerTurn, 2600);
    }
  }

  function describeBoard() {
    deferComputer();
    var text = hi()
      ? ('आपके मोहरे: ' + listText('you') + '। कंप्यूटर के मोहरे: ' + listText('comp') + '। घर पहुँचे: आपके ' +
         countHome('you') + ', कंप्यूटर के ' + countHome('comp') + '। ')
      : ('Your tokens: ' + listText('you') + '. The computer\'s tokens: ' + listText('comp') + '. Home: ' +
         countHome('you') + ' of yours, ' + countHome('comp') + ' of the computer\'s. ');
    if (state.over) { say(text + endText()); return; }
    say(text + (state.turn === 'you' ? (hi() ? 'आपकी बारी।' : 'Your turn.')
                                     : (hi() ? 'कंप्यूटर की बारी।' : "The computer's turn.")));
  }

  function statusReport() {
    deferComputer();
    var t;
    if (state.over) { say(endText()); return; }
    t = state.turn === 'you' ? (hi() ? 'आपकी बारी। ' : 'Your turn. ') : (hi() ? 'कंप्यूटर की बारी। ' : "The computer's turn. ");
    if (state.dice) { t += hi() ? ('पासा ' + state.dice + ' है। ') : ('The dice shows ' + state.dice + '. '); }
    t += hi() ? ('घर पहुँचे मोहरे: आपके ' + countHome('you') + ', कंप्यूटर के ' + countHome('comp') + '। आपके मोहरे: ' + listText('you'))
              : ('Tokens home: ' + countHome('you') + ' of yours, ' + countHome('comp') + ' of the computer\'s. Your tokens: ' + listText('you'));
    say(t);
  }

  /* ---------- keys ---------- */
  buildBoardVisual();

  boardEl.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.altKey || e.metaKey) { return; }
    var k = e.key;
    var ch = (typeof k === 'string' && k.length === 1) ? k.toLowerCase() : '';
    if (k === 'ArrowRight' || k === 'ArrowDown') {
      e.preventDefault(); selectToken(selected === 4 ? 1 : selected + 1); return;
    }
    if (k === 'ArrowLeft' || k === 'ArrowUp') {
      e.preventDefault(); selectToken(selected === 1 ? 4 : selected - 1); return;
    }
    if (k === 'Enter' || k === ' ' || k === 'Spacebar') { e.preventDefault(); playToken(selected); return; }
    if (ch >= '1' && ch <= '4') { e.preventDefault(); selectToken(parseInt(ch, 10)); return; }
    if (ch === 'r') { e.preventDefault(); roll(); return; }
    if (ch === 'b') { e.preventDefault(); describeBoard(); return; }
    if (ch === 's') { e.preventDefault(); statusReport(); return; }
    if (ch === 'u') { e.preventDefault(); undoMove(); return; }
    if (ch === 'n') { e.preventDefault(); newGame(); return; }
  });

  var actions = { roll: roll, describe: describeBoard, status: statusReport, undo: undoMove, new: newGame };
  Array.prototype.forEach.call(document.querySelectorAll('[data-ludo]'), function (btn) {
    btn.addEventListener('click', function () {
      var action = actions[btn.getAttribute('data-ludo')];
      if (action) { action(); }
    });
  });

  Array.prototype.forEach.call(document.querySelectorAll('[data-token]'), function (btn) {
    btn.addEventListener('click', function () {
      var n = parseInt(btn.getAttribute('data-token'), 10);
      selected = n;
      render();
      playToken(n);
    });
  });

  buildLists();
  buildTextBoard();
  render();
  snapshots.push(clone());
})(typeof window !== 'undefined' ? window : this);
