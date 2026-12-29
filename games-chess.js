/* =========================================================
   games-chess.js — chess against the computer, keyboard only.
   Loaded only on chess.html and chess-hi.html.
   The board is one focusable area; the arrow keys move a cursor,
   and everything is said through the page's polite live region.
   No libraries, no images, no sound files.
   ========================================================= */
(function (global) {
"use strict";
/* A small, plain chess engine. No libraries.
   Squares: 0 = a8, 7 = h8, 56 = a1, 63 = h1.
   Pieces: uppercase white (P N B R Q K), lowercase black. Empty is ''. */

var FILES = 'abcdefgh';
var KNIGHT_OFF = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
var DIAG = [[1, 1], [1, -1], [-1, -1], [-1, 1]];
var ORTH = [[0, 1], [0, -1], [1, 0], [-1, 0]];
var ALL8 = ORTH.concat(DIAG);
var KING_OFF = ALL8;

function sqName(i) { return FILES.charAt(i % 8) + (8 - Math.floor(i / 8)); }
function sqIndex(s) { return (8 - parseInt(s.charAt(1), 10)) * 8 + FILES.indexOf(s.charAt(0)); }
function onB(f, r) { return f >= 0 && f < 8 && r >= 0 && r < 8; }
function tSq(f, r) { return r * 8 + f; }
function colorOf(p) { if (!p) { return ''; } return p === p.toUpperCase() ? 'w' : 'b'; }
function other(c) { return c === 'w' ? 'b' : 'w'; }

function emptyBoard() {
  var b = [], i;
  for (i = 0; i < 64; i += 1) { b.push(''); }
  return b;
}

function fenBoard(fen) {
  var rows = fen.split(' ')[0].split('/');
  var b = emptyBoard();
  var r, f, i, ch, n;
  for (r = 0; r < 8; r += 1) {
    f = 0;
    for (i = 0; i < rows[r].length; i += 1) {
      ch = rows[r].charAt(i);
      if (ch >= '1' && ch <= '8') {
        for (n = 0; n < parseInt(ch, 10); n += 1) { b[tSq(f, r)] = ''; f += 1; }
      } else {
        b[tSq(f, r)] = ch; f += 1;
      }
    }
  }
  return b;
}

function fromFen(fen) {
  var parts = fen.split(/\s+/);
  return {
    board: fenBoard(fen),
    turn: parts[1] || 'w',
    castle: {
      wK: (parts[2] || '').indexOf('K') !== -1,
      wQ: (parts[2] || '').indexOf('Q') !== -1,
      bK: (parts[2] || '').indexOf('k') !== -1,
      bQ: (parts[2] || '').indexOf('q') !== -1
    },
    ep: parts[3] && parts[3] !== '-' ? sqIndex(parts[3]) : -1,
    half: parseInt(parts[4] || '0', 10) || 0,
    full: parseInt(parts[5] || '1', 10) || 1
  };
}

function newPosition() {
  return fromFen('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
}

function kingSquare(b, color) {
  var k = color === 'w' ? 'K' : 'k', i;
  for (i = 0; i < 64; i += 1) { if (b[i] === k) { return i; } }
  return -1;
}

function isAttacked(b, sq, by) {
  var f = sq % 8, r = (sq - f) / 8, k, nf, nr, s, p;
  var pawn = by === 'w' ? 'P' : 'p';
  var pawnRow = by === 'w' ? r + 1 : r - 1;
  if (pawnRow >= 0 && pawnRow < 8) {
    if (f > 0 && b[tSq(f - 1, pawnRow)] === pawn) { return true; }
    if (f < 7 && b[tSq(f + 1, pawnRow)] === pawn) { return true; }
  }
  var knight = by === 'w' ? 'N' : 'n';
  for (k = 0; k < 8; k += 1) {
    nf = f + KNIGHT_OFF[k][0]; nr = r + KNIGHT_OFF[k][1];
    if (onB(nf, nr) && b[tSq(nf, nr)] === knight) { return true; }
  }
  var king = by === 'w' ? 'K' : 'k';
  for (k = 0; k < 8; k += 1) {
    nf = f + KING_OFF[k][0]; nr = r + KING_OFF[k][1];
    if (onB(nf, nr) && b[tSq(nf, nr)] === king) { return true; }
  }
  var rook = by === 'w' ? 'R' : 'r';
  var bishop = by === 'w' ? 'B' : 'b';
  var queen = by === 'w' ? 'Q' : 'q';
  for (k = 0; k < 4; k += 1) {
    nf = f; nr = r;
    while (true) {
      nf += ORTH[k][0]; nr += ORTH[k][1];
      if (!onB(nf, nr)) { break; }
      p = b[tSq(nf, nr)];
      if (p) { if (p === rook || p === queen) { return true; } break; }
    }
  }
  for (k = 0; k < 4; k += 1) {
    nf = f; nr = r;
    while (true) {
      nf += DIAG[k][0]; nr += DIAG[k][1];
      if (!onB(nf, nr)) { break; }
      p = b[tSq(nf, nr)];
      if (p) { if (p === bishop || p === queen) { return true; } break; }
    }
  }
  return false;
}

function inCheck(pos, color) {
  var k = kingSquare(pos.board, color);
  return k !== -1 && isAttacked(pos.board, k, other(color));
}

function mkMove(from, to, piece, captured, promo, ep, castle) {
  return { from: from, to: to, piece: piece, captured: captured, promo: promo || '', ep: !!ep, castle: castle || '' };
}

function pushPawnMove(out, from, to, piece, toRow, color, captured) {
  if (toRow === 0 || toRow === 7) {
    out.push(mkMove(from, to, piece, captured, 'q'));
    out.push(mkMove(from, to, piece, captured, 'r'));
    out.push(mkMove(from, to, piece, captured, 'b'));
    out.push(mkMove(from, to, piece, captured, 'n'));
  } else {
    out.push(mkMove(from, to, piece, captured));
  }
}

function genPseudo(pos, color) {
  var b = pos.board, out = [], i, p, f, r, t, k, df, s, dirs, nf, nr, step;
  var up = color === 'w' ? -1 : 1;
  for (i = 0; i < 64; i += 1) {
    p = b[i];
    if (!p || colorOf(p) !== color) { continue; }
    f = i % 8; r = (i - f) / 8;
    t = p.toUpperCase();
    if (t === 'P') {
      if (onB(f, r + up)) {
        s = tSq(f, r + up);
        if (!b[s]) {
          pushPawnMove(out, i, s, p, r + up, color, '');
          if (r === (color === 'w' ? 6 : 1)) {
            var two = tSq(f, r + 2 * up);
            if (!b[two]) { out.push(mkMove(i, two, p, '')); }
          }
        }
        for (df = -1; df <= 1; df += 2) {
          if (!onB(f + df, r + up)) { continue; }
          s = tSq(f + df, r + up);
          if (b[s] && colorOf(b[s]) !== color) {
            pushPawnMove(out, i, s, p, r + up, color, b[s]);
          } else if (s === pos.ep) {
            out.push(mkMove(i, s, p, color === 'w' ? 'p' : 'P', '', true));
          }
        }
      }
    } else if (t === 'N' || t === 'K') {
      dirs = t === 'N' ? KNIGHT_OFF : KING_OFF;
      for (k = 0; k < 8; k += 1) {
        nf = f + dirs[k][0]; nr = r + dirs[k][1];
        if (!onB(nf, nr)) { continue; }
        s = tSq(nf, nr);
        if (!b[s]) { out.push(mkMove(i, s, p, '')); }
        else if (colorOf(b[s]) !== color) { out.push(mkMove(i, s, p, b[s])); }
      }
    } else {
      dirs = t === 'B' ? DIAG : (t === 'R' ? ORTH : ALL8);
      for (k = 0; k < dirs.length; k += 1) {
        nf = f; nr = r;
        while (true) {
          nf += dirs[k][0]; nr += dirs[k][1];
          if (!onB(nf, nr)) { break; }
          s = tSq(nf, nr);
          if (!b[s]) { out.push(mkMove(i, s, p, '')); }
          else { if (colorOf(b[s]) !== color) { out.push(mkMove(i, s, p, b[s])); } break; }
        }
      }
    }
  }

  /* Castling: king and rook have not moved, the squares between are empty,
     the king is not in check, and it does not pass through or land on an
     attacked square. */
  var kSq = color === 'w' ? 60 : 4;
  var rookChar = color === 'w' ? 'R' : 'r';
  var opp = other(color);
  if (b[kSq] === (color === 'w' ? 'K' : 'k') && !isAttacked(b, kSq, opp)) {
    if (pos.castle[color + 'K'] && b[kSq + 3] === rookChar && !b[kSq + 1] && !b[kSq + 2] &&
        !isAttacked(b, kSq + 1, opp) && !isAttacked(b, kSq + 2, opp)) {
      out.push(mkMove(kSq, kSq + 2, b[kSq], '', '', false, 'K'));
    }
    if (pos.castle[color + 'Q'] && b[kSq - 4] === rookChar && !b[kSq - 1] && !b[kSq - 2] && !b[kSq - 3] &&
        !isAttacked(b, kSq - 1, opp) && !isAttacked(b, kSq - 2, opp)) {
      out.push(mkMove(kSq, kSq - 2, b[kSq], '', '', false, 'Q'));
    }
  }
  return out;
}

function makeMove(pos, m) {
  var b = pos.board;
  var color = colorOf(m.piece);
  var undo = {
    m: m,
    castle: { wK: pos.castle.wK, wQ: pos.castle.wQ, bK: pos.castle.bK, bQ: pos.castle.bQ },
    ep: pos.ep,
    half: pos.half,
    full: pos.full,
    capSq: -1
  };
  b[m.from] = '';
  if (m.ep) {
    undo.capSq = m.to + (color === 'w' ? 8 : -8);
    b[undo.capSq] = '';
  }
  b[m.to] = m.promo ? (color === 'w' ? m.promo.toUpperCase() : m.promo.toLowerCase()) : m.piece;

  if (m.castle) {
    var row = Math.floor(m.from / 8);
    var rook = color === 'w' ? 'R' : 'r';
    if (m.castle === 'K') { b[tSq(7, row)] = ''; b[tSq(5, row)] = rook; }
    else { b[tSq(0, row)] = ''; b[tSq(3, row)] = rook; }
  }

  if (m.piece === 'K') { pos.castle.wK = false; pos.castle.wQ = false; }
  if (m.piece === 'k') { pos.castle.bK = false; pos.castle.bQ = false; }
  if (m.from === 63 || m.to === 63) { pos.castle.wK = false; }
  if (m.from === 56 || m.to === 56) { pos.castle.wQ = false; }
  if (m.from === 7 || m.to === 7) { pos.castle.bK = false; }
  if (m.from === 0 || m.to === 0) { pos.castle.bQ = false; }

  if (m.piece.toUpperCase() === 'P' && Math.abs(m.to - m.from) === 16) {
    pos.ep = (m.from + m.to) / 2;
  } else {
    pos.ep = -1;
  }

  pos.half = (m.piece.toUpperCase() === 'P' || m.captured) ? 0 : pos.half + 1;
  pos.turn = other(pos.turn);
  if (pos.turn === 'w') { pos.full += 1; }
  return undo;
}

function unmakeMove(pos, undo) {
  var b = pos.board, m = undo.m;
  var color = colorOf(m.piece);
  b[m.from] = m.piece;
  b[m.to] = '';
  if (m.ep) { b[undo.capSq] = color === 'w' ? 'p' : 'P'; }
  else if (m.captured) { b[m.to] = m.captured; }
  if (m.castle) {
    var row = Math.floor(m.from / 8);
    var rook = color === 'w' ? 'R' : 'r';
    if (m.castle === 'K') { b[tSq(5, row)] = ''; b[tSq(7, row)] = rook; }
    else { b[tSq(3, row)] = ''; b[tSq(0, row)] = rook; }
  }
  pos.castle = undo.castle;
  pos.ep = undo.ep;
  pos.half = undo.half;
  pos.full = undo.full;
  pos.turn = other(pos.turn);
}

function legalMoves(pos, color) {
  var me = color || pos.turn;
  var pseudo = genPseudo(pos, me);
  var out = [], i, undo;
  for (i = 0; i < pseudo.length; i += 1) {
    undo = makeMove(pos, pseudo[i]);
    if (!inCheck(pos, me)) { out.push(pseudo[i]); }
    unmakeMove(pos, undo);
  }
  return out;
}

function movesFrom(pos, from, color) {
  var all = legalMoves(pos, color || pos.turn), out = [], i;
  for (i = 0; i < all.length; i += 1) { if (all[i].from === from) { out.push(all[i]); } }
  return out;
}

function findMove(pos, from, to, color) {
  var all = legalMoves(pos, color || pos.turn), i;
  for (i = 0; i < all.length; i += 1) {
    if (all[i].from === from && all[i].to === to) { return all[i]; }
  }
  return null;
}

function insufficientMaterial(b) {
  var i, p, pieces = [];
  for (i = 0; i < 64; i += 1) {
    p = b[i];
    if (!p) { continue; }
    if (p === 'K' || p === 'k') { continue; }
    pieces.push(p);
  }
  if (pieces.length === 0) { return true; }
  /* Only a lone king, or a king with one knight or bishop against a king.
     Two bishops or two knights are not called a draw here: a win is still
     possible, so the game goes on. */
  if (pieces.length === 1 && 'NBnb'.indexOf(pieces[0]) !== -1) { return true; }
  return false;
}

/* What is the state of the game, in words the page can use. */
function gameState(pos) {
  var moves = legalMoves(pos, pos.turn);
  var checked = inCheck(pos, pos.turn);
  if (moves.length === 0) {
    if (checked) { return { over: true, result: other(pos.turn), reason: 'checkmate' }; }
    return { over: true, result: 'draw', reason: 'stalemate' };
  }
  if (pos.half >= 100) { return { over: true, result: 'draw', reason: 'fifty' }; }
  if (insufficientMaterial(pos.board)) { return { over: true, result: 'draw', reason: 'material' }; }
  return { over: false, result: '', reason: checked ? 'check' : '' };
}

/* ---------- A simple opponent: two half moves deep, a little random ---------- */
var VALUE = { P: 100, N: 320, B: 330, R: 500, Q: 900, K: 0 };
var CENTRE = [0, 1, 2, 3, 3, 2, 1, 0];

function evaluate(pos) {
  var b = pos.board, score = 0, i, p, t, f, r, sign;
  for (i = 0; i < 64; i += 1) {
    p = b[i];
    if (!p) { continue; }
    t = p.toUpperCase();
    f = i % 8; r = (i - f) / 8;
    sign = colorOf(p) === 'w' ? 1 : -1;
    score += sign * VALUE[t];
    if (t === 'N' || t === 'B') {
      score += sign * (CENTRE[f] + CENTRE[r]);
    }
    if (t === 'P') {
      score += sign * (colorOf(p) === 'w' ? (6 - r) : (r - 1)) * 2;
    }
  }
  return pos.turn === 'w' ? score : -score;
}

function search(pos, depth, alpha, beta) {
  if (depth === 0) { return evaluate(pos); }
  var moves = legalMoves(pos, pos.turn);
  if (moves.length === 0) {
    return inCheck(pos, pos.turn) ? -100000 + (4 - depth) : 0;
  }
  var best = -Infinity, i, undo, score;
  for (i = 0; i < moves.length; i += 1) {
    undo = makeMove(pos, moves[i]);
    score = -search(pos, depth - 1, -beta, -alpha);
    unmakeMove(pos, undo);
    if (score > best) { best = score; }
    if (best > alpha) { alpha = best; }
    if (alpha >= beta) { break; }
  }
  return best;
}

/* Picks a move for the side to play. Depth 2 = it sees the next capture
   and the reply to it, and nothing further. Not a strong player. */
function chooseMove(pos, depth) {
  var d = depth || 2;
  var moves = legalMoves(pos, pos.turn), i, undo, score, scored = [];
  var best = -Infinity;
  for (i = 0; i < moves.length; i += 1) {
    undo = makeMove(pos, moves[i]);
    score = -search(pos, d - 1, -Infinity, Infinity);
    unmakeMove(pos, undo);
    score += Math.random() * 12;
    scored.push({ m: moves[i], s: score });
    if (score > best) { best = score; }
  }
  var near = [], limit = best - 25;
  for (i = 0; i < scored.length; i += 1) { if (scored[i].s >= limit) { near.push(scored[i]); } }
  if (!near.length) { return moves[Math.floor(Math.random() * moves.length)]; }
  return near[Math.floor(Math.random() * near.length)].m;
}

function perft(pos, depth) {
  if (depth === 0) { return 1; }
  var moves = legalMoves(pos, pos.turn), total = 0, i, undo;
  for (i = 0; i < moves.length; i += 1) {
    undo = makeMove(pos, moves[i]);
    total += perft(pos, depth - 1);
    unmakeMove(pos, undo);
  }
  return total;
}

var Engine = {
  sqName: sqName, sqIndex: sqIndex, newPosition: newPosition, fromFen: fromFen,
  legalMoves: legalMoves, movesFrom: movesFrom, findMove: findMove,
  makeMove: makeMove, unmakeMove: unmakeMove, inCheck: inCheck, kingSquare: kingSquare,
  gameState: gameState, chooseMove: chooseMove, evaluate: evaluate, perft: perft, genPseudo: genPseudo,
  colorOf: colorOf, other: other
};

if (typeof module !== 'undefined' && module.exports) { module.exports = Engine; }

  if (typeof document === 'undefined') { return; }

  var boardEl = document.getElementById('chessBoard');
  if (!boardEl) { return; }

  /* =========================================================
     Words. One table per language; sentences are built below.
     ========================================================= */
  var LANG = (document.documentElement.lang || 'en').toLowerCase().indexOf('hi') === 0 ? 'hi' : 'en';

  var PIECE = {
    en: { P: 'pawn', N: 'knight', B: 'bishop', R: 'rook', Q: 'queen', K: 'king' },
    hi: { P: 'प्यादा', N: 'घोड़ा', B: 'ऊँट', R: 'हाथी', Q: 'वज़ीर', K: 'राजा' }
  }[LANG];

  var PLURAL = {
    en: { P: 'pawns', N: 'knights', B: 'bishops', R: 'rooks', Q: 'queens', K: 'kings' },
    hi: { P: 'प्यादे', N: 'घोड़े', B: 'ऊँट', R: 'हाथी', Q: 'वज़ीर', K: 'राजा' }
  }[LANG];

  var COLOUR = { en: { w: 'white', b: 'black' }, hi: { w: 'सफ़ेद', b: 'काला' } }[LANG];

  var GLYPH = {
    K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘', P: '♙',
    k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟'
  };

  function hi() { return LANG === 'hi'; }
  function pieceName(p) { return PIECE[p.toUpperCase()]; }

  function joinList(arr) {
    if (!arr.length) { return ''; }
    if (arr.length === 1) { return arr[0]; }
    if (arr.length === 2) { return arr[0] + (hi() ? ' और ' : ' and ') + arr[1]; }
    return arr.slice(0, -1).join(', ') + (hi() ? ' और ' : ', and ') + arr[arr.length - 1];
  }

  /* "your white pawn" / "आपका सफ़ेद प्यादा" */
  function withOwner(c, p, owner) {
    if (hi()) { return (owner === 'you' ? 'आपका ' : 'कंप्यूटर का ') + COLOUR[c] + ' ' + pieceName(p); }
    return (owner === 'you' ? 'your ' : "the computer's ") + COLOUR[c] + ' ' + pieceName(p);
  }

  /* A full sentence for a move that has just been played. */
  function moveSentence(m, owner) {
    var c = colorOf(m.piece);
    var from = sqName(m.from), to = sqName(m.to);
    var who = owner === 'you'
      ? (hi() ? 'आपने' : 'You')
      : (hi() ? 'कंप्यूटर ने' : 'The computer');
    var mine = hi() ? 'अपना ' : (owner === 'you' ? 'your ' : 'its ');

    if (m.castle) {
      var side = m.castle === 'K' ? (hi() ? 'राजा' : "king's") : (hi() ? 'वज़ीर' : "queen's");
      if (hi()) { return who + ' ' + side + ' की तरफ़ कैसलिंग की।'; }
      return who + ' castled on the ' + side + ' side.';
    }

    if (m.promo) {
      if (hi()) {
        return who + ' का प्यादा ' + to + ' पर पहुँचा और ' + pieceName(m.promo) + ' बन गया।';
      }
      return who + ' pawn reached ' + to + ' and became a ' + pieceName(m.promo) + '.';
    }

    if (m.captured) {
      var takenBy = colorOf(m.captured);
      if (hi()) {
        return who + ' ' + mine + pieceName(m.piece) + ' ' + from + ' से ' + to + ' पर चलाया और ' +
          COLOUR[takenBy] + ' ' + pieceName(m.captured) + ' मारा।';
      }
      return who + ' moved ' + mine + pieceName(m.piece) + ' from ' + from + ' to ' + to +
        ' and took the ' + COLOUR[takenBy] + ' ' + pieceName(m.captured) + '.';
    }

    if (hi()) { return who + ' ' + mine + pieceName(m.piece) + ' ' + from + ' से ' + to + ' पर चलाया।'; }
    return who + ' moved ' + mine + pieceName(m.piece) + ' from ' + from + ' to ' + to + '.';
  }

  /* A short entry for the list of legal moves. */
  function moveShort(m) {
    var from = sqName(m.from), to = sqName(m.to);
    if (m.castle) {
      if (hi()) { return (m.castle === 'K' ? 'राजा की तरफ़' : 'वज़ीर की तरफ़') + ' कैसलिंग'; }
      return 'castle on the ' + (m.castle === 'K' ? "king's" : "queen's") + ' side';
    }
    if (m.captured) {
      if (hi()) { return pieceName(m.piece) + ' ' + from + ' से ' + to + ' पर, ' + COLOUR[colorOf(m.captured)] + ' ' + pieceName(m.captured) + ' मारना'; }
      return pieceName(m.piece) + ' ' + from + ' to ' + to + ', taking the ' + COLOUR[colorOf(m.captured)] + ' ' + pieceName(m.captured);
    }
    if (hi()) { return pieceName(m.piece) + ' ' + from + ' से ' + to; }
    return pieceName(m.piece) + ' ' + from + ' to ' + to;
  }

  function describeSquare(i) {
    var p = pos.board[i], n = sqName(i), c, t, moves, targets;
    if (!p) {
      return hi() ? (n + ', खाली जगह।') : (n + ', empty square.');
    }
    c = colorOf(p);
    t = p.toUpperCase();
    if (c === 'w') {
      moves = Engine.movesFrom(pos, i, 'w');
      targets = [];
      moves.forEach(function (m) {
        var target = sqName(m.to);
        if (targets.indexOf(target) === -1) { targets.push(target); }
      });
      if (!targets.length) {
        return hi()
          ? (n + ', आपका ' + COLOUR[c] + ' ' + pieceName(t) + '। अभी इसकी कोई जायज़ चाल नहीं है।')
          : (n + ', ' + withOwner(c, t, 'you') + '. It has no legal move just now.');
      }
      return hi()
        ? (n + ', आपका ' + COLOUR[c] + ' ' + pieceName(t) + '। यह ' + joinList(targets) + ' पर जा सकता है।')
        : (n + ', ' + withOwner(c, t, 'you') + '. It can move to ' + joinList(targets) + '.');
    }
    return hi()
      ? (n + ', कंप्यूटर का ' + COLOUR[c] + ' ' + pieceName(t) + '।')
      : (n + ', ' + withOwner(c, t, 'comp') + '.');
  }

  /* Pieces of one colour, grouped: "rooks on a1 and h1". */
  function groupPieces(b, color) {
    var order = ['K', 'Q', 'R', 'B', 'N', 'P'], out = [], o, i, p, list;
    for (o = 0; o < order.length; o += 1) {
      list = [];
      for (i = 0; i < 64; i += 1) {
        p = b[i];
        if (p && colorOf(p) === color && p.toUpperCase() === order[o]) { list.push(sqName(i)); }
      }
      if (!list.length) { continue; }
      if (hi()) {
        out.push((list.length === 1 ? pieceName(order[o]) : PLURAL[order[o]]) + ' ' + joinList(list) + ' पर');
      } else if (list.length === 1) {
        out.push(pieceName(order[o]) + ' on ' + list[0]);
      } else {
        out.push(PLURAL[order[o]] + ' on ' + joinList(list));
      }
    }
    return out.join(', ');
  }

  function onePiece(p) {
    if (hi()) { return 'एक ' + COLOUR[colorOf(p)] + ' ' + pieceName(p); }
    return 'a ' + COLOUR[colorOf(p)] + ' ' + pieceName(p);
  }

  /* =========================================================
     The game itself
     ========================================================= */
  var pos = Engine.newPosition();
  var cursor = Engine.sqIndex('e2');
  var selected = -1;
  var history = [];
  var takenByWhite = [];
  var takenByBlack = [];
  var over = false;
  var result = '';
  var reason = '';
  var timer = null;
  var cells = [];
  var textRows = [];
  var messageEl = document.getElementById('chessMessage');
  var textBoardEl = document.getElementById('chessTextBoard');
  var cursorEl = document.getElementById('chessCursor');
  var lastFrom = -1;
  var lastTo = -1;

  /* One polite live region for the whole page: the one script.js made. */
  function say(text) {
    if (messageEl) { messageEl.textContent = text; }
    if (typeof global.rkAnnounce === 'function') { global.rkAnnounce(text); return; }
    var live = document.getElementById('status');
    if (live) { live.textContent = text; }
  }

  function buildBoard() {
    var i, cell, span;
    for (i = 0; i < 64; i += 1) {
      cell = document.createElement('div');
      cell.className = 'sq';
      cell.setAttribute('aria-hidden', 'true');
      span = document.createElement('span');
      span.className = 'glyph';
      cell.appendChild(span);
      var coord = document.createElement('span');
      coord.className = 'coord';
      cell.appendChild(coord);
      boardEl.appendChild(cell);
      cells.push(cell);
    }
  }

  function buildTextBoard() {
    var r, p;
    if (!textBoardEl) { return; }
    for (r = 0; r < 8; r += 1) {
      p = document.createElement('p');
      textBoardEl.appendChild(p);
      textRows.push(p);
    }
  }

  /* The squares the picked-up piece can move to, for the eye. */
  function targetSquares() {
    var out = [], moves, i;
    if (selected === -1) { return out; }
    moves = Engine.movesFrom(pos, selected, 'w');
    for (i = 0; i < moves.length; i += 1) {
      if (out.indexOf(moves[i].to) === -1) { out.push(moves[i].to); }
    }
    return out;
  }

  function render() {
    var i, p, f, r, cls, parts, row, targets = targetSquares();
    for (i = 0; i < 64; i += 1) {
      p = pos.board[i];
      f = i % 8;
      r = (i - f) / 8;
      cls = 'sq ' + (((f + r) % 2 === 0) ? 'dark' : 'light');
      if (p) { cls += (p === p.toUpperCase() ? ' p-w' : ' p-b'); }
      if (i === cursor) { cls += ' cur'; }
      if (i === selected) { cls += ' sel'; }
      if (i === lastFrom || i === lastTo) { cls += ' last'; }
      if (targets.indexOf(i) > -1) { cls += ' move'; }
      cells[i].className = cls;
      cells[i].firstChild.textContent = p ? GLYPH[p] : '';
      cells[i].lastChild.textContent = (r === 7 ? String.fromCharCode(97 + f) : '') +
        (f === 0 ? String(8 - r) : '');
    }
    if (cursorEl) { cursorEl.textContent = describeSquare(cursor); }
    for (r = 0; r < 8; r += 1) {
      parts = [];
      for (f = 0; f < 8; f += 1) {
        i = r * 8 + f;
        p = pos.board[i];
        if (p) {
          parts.push(hi()
            ? (COLOUR[colorOf(p)] + ' ' + pieceName(p) + ' ' + sqName(i) + ' पर')
            : (COLOUR[colorOf(p)] + ' ' + pieceName(p) + ' on ' + sqName(i)));
        }
      }
      textRows[r].textContent = (hi() ? 'पंक्ति ' : 'Row ') + (8 - r) + ': ' +
        (parts.length ? parts.join(', ') : (hi() ? 'खाली' : 'empty'));
    }
  }

  function endText() {
    if (!over) { return ''; }
    if (reason === 'checkmate') {
      if (result === 'w') {
        return hi() ? 'शह और मात। आप जीत गए। नया खेल शुरू करने के लिए R दबाइए।'
                    : 'Checkmate. You win. Press R to start a new game.';
      }
      return hi() ? 'शह और मात। कंप्यूटर जीत गया। पिछली चाल वापस लेने के लिए U दबाइए, या नया खेल शुरू करने के लिए R।'
                  : 'Checkmate. The computer wins. Press U to take the last move back, or R to start a new game.';
    }
    if (reason === 'stalemate') {
      return hi() ? 'गतिरोध। खेल बराबरी पर छूटा। नया खेल शुरू करने के लिए R दबाइए।'
                  : 'Stalemate. It is a draw. Press R to start a new game.';
    }
    if (reason === 'fifty') {
      return hi() ? 'बराबरी: पचास चालों तक कोई मोहरा नहीं मारा गया और कोई प्यादा नहीं चला। नया खेल शुरू करने के लिए R दबाइए।'
                  : 'Draw: fifty moves without a capture or a pawn move. Press R to start a new game.';
    }
    if (reason === 'material') {
      return hi() ? 'बराबरी: जीतने के लिए ज़रूरी मोहरे किसी भी तरफ़ नहीं बचे। नया खेल शुरू करने के लिए R दबाइए।'
                  : 'Draw: neither side has enough pieces left to win. Press R to start a new game.';
    }
    return '';
  }

  function turnText() {
    if (over) { return endText(); }
    return hi() ? 'अब आपकी बारी।' : 'Your turn.';
  }

  function takenText() {
    var mine = takenByWhite.map(onePiece);
    var theirs = takenByBlack.map(onePiece);
    var a = hi()
      ? ('आपने लिया: ' + (mine.length ? joinList(mine) : 'कुछ नहीं') + '।')
      : ('You have taken: ' + (mine.length ? joinList(mine) : 'nothing') + '.');
    var b = hi()
      ? ('कंप्यूटर ने लिया: ' + (theirs.length ? joinList(theirs) : 'कुछ नहीं') + '।')
      : ('The computer has taken: ' + (theirs.length ? joinList(theirs) : 'nothing') + '.');
    return a + ' ' + b;
  }

  function checkGame() {
    var st = Engine.gameState(pos);
    over = st.over;
    result = st.result;
    reason = st.reason;
    return st;
  }

  function playPlayerMove(m) {
    var undo = Engine.makeMove(pos, m);
    history.push({ undo: undo, move: m, by: 'you' });
    if (m.captured) { takenByWhite.push(m.captured); }
    selected = -1;
    cursor = m.to;
    lastFrom = m.from;
    lastTo = m.to;
    var st = checkGame();
    var text = moveSentence(m, 'you');
    if (!st.over && st.reason === 'check') { text += hi() ? ' शह।' : ' Check.'; }
    render();
    if (st.over) { say(text + ' ' + endText()); return; }
    say(text);
    timer = global.setTimeout(computerTurn, 900);
  }

  function computerTurn() {
    timer = null;
    if (over) { return; }
    var m = Engine.chooseMove(pos, 2);
    if (!m) { checkGame(); say(endText()); return; }
    var undo = Engine.makeMove(pos, m);
    history.push({ undo: undo, move: m, by: 'comp' });
    if (m.captured) { takenByBlack.push(m.captured); }
    lastFrom = m.from;
    lastTo = m.to;
    var st = checkGame();
    var text = moveSentence(m, 'comp');
    if (!st.over && st.reason === 'check') {
      text += hi() ? ' आपका राजा शह में है।' : ' Your king is in check.';
    }
    render();
    if (st.over) { say(text + ' ' + endText()); return; }
    say(text + ' ' + turnText());
  }

  function undoMove() {
    if (timer) { global.clearTimeout(timer); timer = null; }
    if (!history.length) {
      say(hi() ? 'वापस लेने के लिए कुछ नहीं है। खेल अभी शुरू में है।'
               : 'There is nothing to undo. You are at the start of the game.');
      return;
    }
    var removed = 0, h;
    while (history.length && removed < 2) {
      h = history.pop();
      Engine.unmakeMove(pos, h.undo);
      if (h.move.captured) {
        if (h.by === 'you') { takenByWhite.pop(); } else { takenByBlack.pop(); }
      }
      removed += 1;
      if (pos.turn === 'w') { break; }
    }
    over = false; result = ''; reason = '';
    selected = -1;
    render();
    say(hi() ? 'पिछली चाल वापस ली गई। अब आपकी बारी।' : 'The last move has been taken back. It is your turn again.');
  }

  function restart() {
    if (timer) { global.clearTimeout(timer); timer = null; }
    pos = Engine.newPosition();
    cursor = Engine.sqIndex('e2');
    selected = -1;
    history = [];
    takenByWhite = [];
    takenByBlack = [];
    over = false; result = ''; reason = '';
    render();
    say(hi() ? 'नया खेल। आप सफ़ेद मोहरे चलाते हैं। बोर्ड सुनने के लिए B दबाइए।'
             : 'New game. You play the white pieces. Press B to hear the board.');
  }

  /* If the computer is about to answer, a description the player asked for
     gets the room to be read first. */
  function deferComputer() {
    if (timer) {
      global.clearTimeout(timer);
      timer = global.setTimeout(computerTurn, 2600);
    }
  }

  function describeBoard() {
    deferComputer();
    var mine = groupPieces(pos.board, 'w');
    var comp = groupPieces(pos.board, 'b');
    var text = hi()
      ? ('आपके मोहरे: ' + (mine || 'कोई नहीं') + '। कंप्यूटर के मोहरे: ' + (comp || 'कोई नहीं') + '। ')
      : ('Your pieces: ' + (mine || 'none') + '. The computer\'s pieces: ' + (comp || 'none') + '. ');
    say(text + turnText() + ' ' + takenText());
  }

  function statusReport() {
    deferComputer();
    var text = hi() ? ('चाल ' + pos.full + '। ') : ('Move ' + pos.full + '. ');
    if (over) { say(text + endText() + ' ' + takenText()); return; }
    var check = Engine.inCheck(pos, 'w');
    text += hi()
      ? (check ? 'आपका राजा शह में है। ' : 'आपका राजा शह में नहीं है। ')
      : (check ? 'Your king is in check. ' : 'Your king is not in check. ');
    say(text + turnText() + ' ' + takenText());
  }

  function legalList() {
    deferComputer();
    if (over) { say(endText()); return; }
    var moves = Engine.legalMoves(pos, 'w'), seen = {}, parts = [];
    moves.forEach(function (m) {
      var key = m.from + '-' + m.to;
      if (seen[key]) { return; }
      seen[key] = true;
      parts.push(moveShort(m));
    });
    if (!parts.length) {
      say(hi() ? 'आपके पास कोई जायज़ चाल नहीं है।' : 'You have no legal moves.');
      return;
    }
    say((hi() ? 'आपकी जायज़ चालें: ' : 'Your legal moves: ') + joinList(parts) + (hi() ? '।' : '.'));
  }

  function whereAmI() { deferComputer(); say(describeSquare(cursor)); }

  function activate() {
    if (over) { say(endText()); return; }
    var p = pos.board[cursor];
    var c = p ? colorOf(p) : '';
    var name = sqName(cursor);
    var moves, targets, head;

    if (selected === -1) {
      if (!p) {
        say(hi() ? (name + ' पर कोई मोहरा नहीं है।') : ('There is no piece on ' + name + '.'));
        return;
      }
      if (c !== 'w') {
        say(hi()
          ? (name + ' पर कंप्यूटर का ' + COLOUR[c] + ' ' + pieceName(p) + ' है। आप सफ़ेद मोहरे चलाते हैं।')
          : ('That is ' + withOwner(c, p, 'comp') + ' on ' + name + '. You play the white pieces.'));
        return;
      }
      selected = cursor;
      render();
      moves = Engine.movesFrom(pos, cursor, 'w');
      targets = [];
      moves.forEach(function (m) {
        var t = sqName(m.to);
        if (targets.indexOf(t) === -1) { targets.push(t); }
      });
      head = hi()
        ? ('आपने ' + name + ' पर अपना ' + COLOUR.w + ' ' + pieceName(p) + ' उठाया।')
        : ('Picked up ' + withOwner('w', p, 'you') + ' on ' + name + '.');
      if (!targets.length) {
        head += hi() ? ' अभी इसकी कोई जायज़ चाल नहीं है।' : ' It has no legal move just now.';
      } else {
        head += hi() ? (' यह ' + joinList(targets) + ' पर जा सकता है।') : (' It can move to ' + joinList(targets) + '.');
      }
      say(head);
      return;
    }

    if (cursor === selected) {
      selected = -1;
      render();
      say(hi() ? 'मोहरा वापस रख दिया। कुछ नहीं चला।' : 'Put the piece back. Nothing moved.');
      return;
    }

    var sel = selected;
    var selPiece = pos.board[sel];

    /* King onto its own rook is a castle. */
    if (p && c === 'w' && selPiece && selPiece.toUpperCase() === 'K' && p.toUpperCase() === 'R') {
      var castleTo = cursor > sel ? sel + 2 : sel - 2;
      var cm = Engine.findMove(pos, sel, castleTo, 'w');
      if (cm) { playPlayerMove(cm); return; }
    }

    var mv = Engine.findMove(pos, sel, cursor, 'w');
    if (mv) { playPlayerMove(mv); return; }

    /* Choosing another of your own pieces starts again with that piece. */
    if (p && c === 'w') { selected = -1; activate(); return; }

    var from = sqName(sel), to = name;
    var pseudo = Engine.genPseudo(pos, 'w').filter(function (m) {
      return m.from === sel && m.to === cursor;
    });
    var inChk = Engine.inCheck(pos, 'w');
    if (pseudo.length) {
      say(inChk
        ? (hi() ? 'यह चाल नहीं चल सकती, क्योंकि आपका राजा शह में है और यह चाल शह नहीं टालती।'
                : 'That move is not allowed, because your king is in check and that move does not stop the check.')
        : (hi() ? 'यह चाल नहीं चल सकती, क्योंकि इससे आपका राजा शह में रह जाएगा।'
                : 'That move is not allowed, because it would leave your king in check.'));
      return;
    }
    say(hi()
      ? (pieceName(selPiece) + ' ' + from + ' से ' + to + ' तक नहीं जा सकता। जायज़ चालें सुनने के लिए L दबाइए।')
      : (pieceName(selPiece) + ' on ' + from + ' cannot reach ' + to + '. Press L to hear the moves it can make.'));
  }

  boardEl.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.altKey || e.metaKey) { return; }
    var k = e.key;
    var f = cursor % 8;
    var r = (cursor - f) / 8;
    var moved = false;
    var ch = (typeof k === 'string' && k.length === 1) ? k.toLowerCase() : '';

    if (k === 'ArrowUp' || k === 'Up') { r = Math.max(0, r - 1); moved = true; }
    else if (k === 'ArrowDown' || k === 'Down') { r = Math.min(7, r + 1); moved = true; }
    else if (k === 'ArrowLeft' || k === 'Left') { f = Math.max(0, f - 1); moved = true; }
    else if (k === 'ArrowRight' || k === 'Right') { f = Math.min(7, f + 1); moved = true; }
    else if (k === 'Home') { f = 0; moved = true; }
    else if (k === 'End') { f = 7; moved = true; }
    else if (k === 'Enter' || k === ' ' || k === 'Spacebar') { e.preventDefault(); activate(); return; }
    else if (k === 'Escape') {
      e.preventDefault();
      if (selected !== -1) {
        selected = -1;
        render();
        say(hi() ? 'चुना हुआ मोहरा वापस रख दिया।' : 'The picked up piece has been put back.');
      }
      return;
    } else if (ch === 'b') { e.preventDefault(); describeBoard(); return; }
    else if (ch === 'l') { e.preventDefault(); legalList(); return; }
    else if (ch === 'w') { e.preventDefault(); whereAmI(); return; }
    else if (ch === 's') { e.preventDefault(); statusReport(); return; }
    else if (ch === 'u') { e.preventDefault(); undoMove(); return; }
    else if (ch === 'r') { e.preventDefault(); restart(); return; }

    if (moved) {
      e.preventDefault();
      cursor = r * 8 + f;
      render();
      say(describeSquare(cursor));
    }
  });

  /* A sighted visitor can also use the mouse: clicking a square does what
     Enter does. The keyboard never needs it. */
  boardEl.addEventListener('click', function (e) {
    var node = e.target;
    while (node && node !== boardEl && node.className.indexOf('sq') !== 0) { node = node.parentNode; }
    if (!node || node === boardEl) { return; }
    var i = Array.prototype.indexOf.call(cells, node);
    if (i === -1) { return; }
    cursor = i;
    render();
    activate();
  });

  /* A big arrow pad, for a phone: the board squares are small on a
     narrow screen, but these buttons are never smaller than 48 pixels. */
  function step(dr, dc) {
    var f = cursor % 8, r = (cursor - f) / 8;
    f = Math.min(7, Math.max(0, f + dc));
    r = Math.min(7, Math.max(0, r + dr));
    cursor = r * 8 + f;
    render();
    say(describeSquare(cursor));
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-step]'), function (btn) {
    btn.addEventListener('click', function () {
      var way = btn.getAttribute('data-step');
      if (way === 'up') { step(-1, 0); }
      else if (way === 'down') { step(1, 0); }
      else if (way === 'left') { step(0, -1); }
      else { step(0, 1); }
    });
  });

  var actions = {
    activate: activate,
    describe: describeBoard,
    moves: legalList,
    where: whereAmI,
    status: statusReport,
    undo: undoMove,
    restart: restart
  };

  Array.prototype.forEach.call(document.querySelectorAll('[data-chess]'), function (btn) {
    btn.addEventListener('click', function () {
      var action = actions[btn.getAttribute('data-chess')];
      if (action) { action(); }
    });
  });

  buildBoard();
  buildTextBoard();
  render();
})(typeof window !== 'undefined' ? window : this);
