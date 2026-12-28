/* =========================================================
   games-football.js — a penalty shoot-out, keyboard only.
   Loaded only on football.html and football-hi.html.
   Nothing here depends on timing or reflexes: you choose a
   zone, the game says what happened. One polite live region.
   ========================================================= */
(function (global) {
"use strict";

  var area = document.getElementById('footballBoard');
  if (!area) { return; }

  var LANG = (document.documentElement.lang || 'en').toLowerCase().indexOf('hi') === 0 ? 'hi' : 'en';
  function hi() { return LANG === 'hi'; }

  var ZONES = [
    { n: 1, en: 'bottom left', hi: 'नीचे बाईं तरफ़' },
    { n: 2, en: 'bottom centre', hi: 'नीचे बीच में' },
    { n: 3, en: 'bottom right', hi: 'नीचे दाईं तरफ़' },
    { n: 4, en: 'top left', hi: 'ऊपर बाईं तरफ़' },
    { n: 5, en: 'top centre', hi: 'ऊपर बीच में' },
    { n: 6, en: 'top right', hi: 'ऊपर दाईं तरफ़' }
  ];

  function zoneName(n) { return ZONES[n - 1][hi() ? 'hi' : 'en']; }

  function zoneList() {
    return ZONES.map(function (z) { return z.n + ' ' + z[hi() ? 'hi' : 'en']; }).join(', ');
  }

  /* The keeper dives low more often than high. The page says so, so a player
     who listens can use it. Nothing else is weighted. */
  function keeperZone() {
    var r = Math.random();
    if (r < 0.6) { return 1 + Math.floor(Math.random() * 3); }
    return 4 + Math.floor(Math.random() * 3);
  }

  function shotZone() { return 1 + Math.floor(Math.random() * 6); }

  var game = {
    round: 1,
    you: 0,
    comp: 0,
    phase: 'shoot',      /* shoot, keep, done */
    over: false,
    last: ''
  };

  var messageEl = document.getElementById('footballMessage');
  var youEl = document.getElementById('scoreYou');
  var compEl = document.getElementById('scoreComp');
  var roundEl = document.getElementById('footballRound');
  var lastEl = document.getElementById('footballLast');

  function say(text) {
    if (messageEl) { messageEl.textContent = text; }
    game.last = text;
    if (typeof global.rkAnnounce === 'function') { global.rkAnnounce(text); return; }
    var live = document.getElementById('status');
    if (live) { live.textContent = text; }
  }

  function scoreText() {
    return hi()
      ? ('आप ' + game.you + ', कंप्यूटर ' + game.comp + '।')
      : ('You ' + game.you + ', the computer ' + game.comp + '.');
  }

  function render() {
    if (youEl) { youEl.textContent = String(game.you); }
    if (compEl) { compEl.textContent = String(game.comp); }
    if (roundEl) {
      roundEl.textContent = game.over
        ? (hi() ? 'खेल खत्म' : 'The shoot-out is over')
        : (hi() ? ('दौर ' + game.round + ' — ' + (game.phase === 'shoot' ? 'आपका प्रयास' : 'आप गोलकीपर हैं'))
                : ('Round ' + game.round + ' — ' + (game.phase === 'shoot' ? 'you shoot' : 'you are the keeper')));
    }
    if (lastEl) { lastEl.textContent = game.last; }
  }

  function choosePrompt() {
    if (hi()) {
      return game.phase === 'shoot'
        ? ('ज़ोन चुनिए, 1 से 6: ' + zoneList() + '।')
        : ('कहाँ डाइव करेंगे, चुनिए, 1 से 6: ' + zoneList() + '।');
    }
    return game.phase === 'shoot'
      ? ('Choose a zone, 1 to 6: ' + zoneList() + '.')
      : ('Choose where to dive, 1 to 6: ' + zoneList() + '.');
  }

  function endText() {
    var line = scoreText();
    if (game.you > game.comp) {
      return line + (hi() ? ' आप जीत गए। नया खेल शुरू करने के लिए N दबाइए।'
                          : ' You win. Press N for a new game.');
    }
    return line + (hi() ? ' कंप्यूटर जीत गया। नया खेल शुरू करने के लिए N दबाइए।'
                        : ' The computer wins. Press N for a new game.');
  }

  function finishRound(prefix) {
    if (game.round >= 5 && game.you !== game.comp) {
      game.over = true;
      game.phase = 'done';
      render();
      say(prefix + ' ' + (hi() ? 'पाँच-पाँच प्रयास पूरे। ' : 'Five kicks each. ') + endText());
      return;
    }
    game.round += 1;
    game.phase = 'shoot';
    render();
    say(prefix + ' ' + (hi() ? ('दौर ' + game.round + '। आपका प्रयास। ') : ('Round ' + game.round + '. You shoot. ')) + choosePrompt());
  }

  function choose(n) {
    if (game.over) { say(endText()); return; }
    if (n < 1 || n > 6) { say(hi() ? '1 से 6 तक कोई नंबर दबाइए।' : 'Press a number from 1 to 6.'); return; }

    if (game.phase === 'shoot') {
      var keeper = keeperZone();
      var scored = keeper !== n;
      if (scored) { game.you += 1; }
      var text = hi()
        ? ('आपने ' + zoneName(n) + ' पर मारा। गोलकीपर ' + zoneName(keeper) + ' पर गया। ' +
           (scored ? 'गोल!' : 'गोलकीपर ने रोक लिया।') + ' ' + scoreText() +
           ' अब आप गोलकीपर हैं। ' + ('कंप्यूटर मारेगा। '))
        : ('You shot ' + zoneName(n) + '. The keeper dived ' + zoneName(keeper) + '. ' +
           (scored ? 'Goal.' : 'The keeper saved it.') + ' ' + scoreText() +
           ' Now you keep: the computer shoots. ');
      game.phase = 'keep';
      render();
      say(text + choosePrompt());
      return;
    }

    if (game.phase === 'keep') {
      var shot = shotZone();
      var saved = shot === n;
      if (!saved) { game.comp += 1; }
      var out = hi()
        ? ('आप ' + zoneName(n) + ' पर गए। कंप्यूटर ने ' + zoneName(shot) + ' पर मारा। ' +
           (saved ? 'आपने रोक लिया, गोल नहीं।' : 'गोल हो गया।') + ' ' + scoreText())
        : ('You dived ' + zoneName(n) + '. The computer shot ' + zoneName(shot) + '. ' +
           (saved ? 'You saved it, no goal.' : 'Goal for the computer.') + ' ' + scoreText());
      render();
      finishRound(out);
      return;
    }
  }

  function status() {
    var text;
    if (game.over) { say(endText()); return; }
    text = hi()
      ? ('दौर ' + game.round + '। ' + scoreText() + ' ' + (game.phase === 'shoot' ? 'आपका प्रयास है।' : 'आप गोलकीपर हैं।') + ' ' + choosePrompt())
      : ('Round ' + game.round + '. ' + scoreText() + ' ' + (game.phase === 'shoot' ? 'You are shooting.' : 'You are the keeper.') + ' ' + choosePrompt());
    say(text);
  }

  function newGame() {
    game = { round: 1, you: 0, comp: 0, phase: 'shoot', over: false, last: '' };
    render();
    say((hi() ? 'नया खेल। पेनल्टी शूटआउट, पहला प्रयास आपका। ' : 'New game. Penalty shoot-out, and you shoot first. ') + choosePrompt());
  }

  /* The first time the pitch is reached, say what the game is and what to do.
     It is said once only, so it never repeats itself. */
  var greeted = false;
  area.addEventListener('focus', function () {
    if (greeted) { return; }
    greeted = true;
    if (!game.last) {
      say((hi() ? 'पेनल्टी शूटआउट। पहला प्रयास आपका। ' : 'Penalty shoot-out. You shoot first. ') + choosePrompt());
    }
  });

  area.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.altKey || e.metaKey) { return; }
    var k = e.key;
    var ch = (typeof k === 'string' && k.length === 1) ? k.toLowerCase() : '';
    if (ch >= '1' && ch <= '6') { e.preventDefault(); choose(parseInt(ch, 10)); return; }
    if (ch === 'b' || ch === 's') { e.preventDefault(); status(); return; }
    if (ch === 'n') { e.preventDefault(); newGame(); return; }
  });

  Array.prototype.forEach.call(document.querySelectorAll('[data-kick]'), function (btn) {
    btn.addEventListener('click', function () {
      var v = btn.getAttribute('data-kick');
      if (v === 'status') { status(); } else if (v === 'new') { newGame(); } else { choose(parseInt(v, 10)); }
    });
  });

  render();
})(typeof window !== 'undefined' ? window : this);
