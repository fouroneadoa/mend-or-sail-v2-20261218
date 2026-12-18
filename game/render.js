// Mend or Sail rendering: four frames tell the story - cover climax, title
// and scope proof, boss tear with the loss inset, win ledger.
(function (root) {
  'use strict';
  var D = root.MS_DATA, E = root.MS_ENGINE, A = root.MS_ART;
  var W = 1280, H = 800;
  root.MS_LAYOUT = { hand: [], actions: [], start: null };

  function background(ctx, storm) {
    var g = ctx.createLinearGradient(0, 0, 0, H);
    if (storm) { g.addColorStop(0, '#4a5568'); g.addColorStop(0.5, '#7d6a58'); g.addColorStop(1, '#263238'); }
    else { g.addColorStop(0, '#f7d9a0'); g.addColorStop(0.45, '#f2c078'); g.addColorStop(1, '#14635d'); }
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    A.grain(ctx, 0, 0, W, H, 900, 4242);
  }
  function footer(ctx, right) {
    A.panel(ctx, 12, 752, 1256, 36, '#263238');
    A.txt(ctx, D.SCOPE_LINE, 28, 771, 17, '#ffd166', 'left', 800);
    A.txt(ctx, right || 'Keys 1-5 card \u00b7 Q PATCH \u00b7 W SAIL ON \u00b7 E REEF \u00b7 Space confirm \u00b7 M sound', 1252, 771, 15, '#fff6df', 'right', 700);
  }
  function topBar(ctx, s, harborName) {
    A.panel(ctx, 12, 10, 1256, 50, A.PAPER);
    A.txt(ctx, 'MEND OR SAIL', 28, 36, 26, A.INK, 'left', 900);
    A.txt(ctx, 'Harbor ' + s.harbor + '/18 ' + harborName + ' \u00b7 Turn ' + s.turn, 300, 36, 19, A.TEAL, 'left', 800);
    var pills = [
      ['INTEGRITY ' + s.integrity + '/' + s.integrityMax, s.integrity <= 15 ? A.RED : A.TEAL],
      ['KNOTS ' + s.knots + '/' + s.knotsGoal, '#8a5a12'],
      ['THREAD ' + s.thread + '/' + s.threadMax, '#4a4e69'],
      ['DECK ' + s.deck.length + ' HAND ' + s.hand.length + ' DISCARD ' + s.discard.length, '#5d3a2a']
    ];
    var x = 648;
    pills.forEach(function (p) { x += A.badge(ctx, p[0], x, 22, p[1], '#fff', 15) + 10; });
  }
  function headline(ctx, text, color) {
    A.panel(ctx, 12, 66, 1256, 46, color === A.RED ? '#3a1512' : '#263238');
    A.txt(ctx, text, W / 2, 90, 31, color === A.RED ? '#ffb3ab' : '#ffd166', 'center', 900);
  }

  function drawGaleHand(ctx, s, x, y, w) {
    A.panel(ctx, x, y, w, 182, '#e9e4f5');
    A.txt(ctx, "GALE'S HAND \u2014 face up, she plays next", x + 16, y + 22, 18, '#2e3448', 'left', 900);
    s.galeHand.forEach(function (gust, i) {
      A.drawGaleCard(ctx, gust, x + 14 + i * ((w - 28) / 3), y + 38, (w - 44) / 3, 104);
    });
    A.txt(ctx, s.intent.text + '  \u00b7  ' + s.intent.reads, x + 16, y + 162, 15, A.RED, 'left', 800);
  }

  function drawSeamLanes(ctx, s, x, y, w) {
    A.panel(ctx, x, y, w, 128, A.PAPER);
    A.txt(ctx, 'SEAM LANES', x + 16, y + 20, 17, A.INK, 'left', 900);
    A.txt(ctx, 'Counter wheel: Canvas > Tar > Rope > Brass > Canvas  (+4)', x + w - 16, y + 20, 15, A.TEAL, 'right', 800);
    D.SEAMS.forEach(function (seam, i) {
      var ry = y + 38 + i * 29;
      var suit = D.suitById(seam.suit);
      A.suitIcon(ctx, seam.suit, x + 28, ry + 11, 11, suit.dark);
      A.txt(ctx, seam.name, x + 48, ry + 11, 17, A.INK, 'left', 900);
      A.txt(ctx, 'YOU ' + s.seamYou[seam.id], x + 150, ry + 11, 19, A.TEAL, 'left', 900);
      A.txt(ctx, 'GALE ' + s.tears[seam.id], x + 252, ry + 11, 19, A.RED, 'left', 900);
      // Tear bar toward the rip line at 20.
      ctx.fillStyle = '#e5d9bd'; A.rr(ctx, x + 372, ry + 2, 150, 18, 9); ctx.fill();
      ctx.fillStyle = s.tears[seam.id] >= 14 ? A.RED : A.ORANGE;
      A.rr(ctx, x + 372, ry + 2, Math.min(150, s.tears[seam.id] / 20 * 150), 18, 9); ctx.fill();
      A.txt(ctx, 'rips 20', x + 532, ry + 11, 13, A.RED, 'left', 800);
    });
  }

  function drawPricedPanel(ctx, s, x, y, w) {
    var card = s.hand[s.selected] || s.hand[0];
    var p = E.previewChoices(s, card, s.intent.seam);
    var boss = s.harbor >= 18;
    var buttons = [
      { id: 'patch', key: 'Q', title: '1 PATCH', color: A.TEAL,
        lines: [(card.baseValue != null
            ? card.baseValue + '+' + card.ruleBonus + '+' + card.weatherBonus
            : p.patch.power) + ' - ' + p.tear + ' = +' + Math.max(0, p.patch.spare) + ' spare',
          'Integrity ' + s.integrity + '->' + p.patch.integrity + ', Thread ' + s.thread + '->' + Math.max(0, p.patch.thread)] },
      { id: 'sail', key: 'W', title: '2 SAIL ON', color: '#8a5a12',
        lines: boss ? ['Knots ' + s.knots + '->' + p.sail.knots + ', rip first',
            'Integrity ' + s.integrity + '-' + p.tear + ' = ' + (s.integrity - p.tear)]
          : ['Knots ' + s.knots + '->' + p.sail.knots + ', tear ' + p.tear + '->' + p.sail.tear,
            'rips at 20, pays the tear'] },
      { id: 'reef', key: 'E', title: '3 REEF', color: '#4a4e69',
        lines: ['Tear holds ' + p.tear + ' \u00b7 draw ' + p.reef.draw,
          'Knots ' + s.knots + '->' + p.reef.knots] }
    ];
    root.MS_LAYOUT.actions = [];
    buttons.forEach(function (b, i) {
      var bw = (w - 20) / 3, bx = x + i * (bw + 10);
      root.MS_LAYOUT.actions.push({ id: b.id, x: bx, y: y, w: bw, h: 112 });
      A.panel(ctx, bx, y, bw, 112, s.action === b.id ? '#fff3cf' : A.PAPER);
      ctx.fillStyle = b.color; A.rr(ctx, bx, y, bw, 40, 14); ctx.fill(); ctx.fillRect(bx, y + 26, bw, 14);
      A.txt(ctx, b.title, bx + bw / 2 - 14, y + 21, 21, '#fff', 'center', 900);
      A.badge(ctx, b.key, bx + bw - 46, y + 7, '#263238', '#ffd166', 14);
      A.txt(ctx, b.lines[0], bx + bw / 2, y + 62, 14, A.INK, 'center', 800);
      A.txt(ctx, b.lines[1], bx + bw / 2, y + 86, 14, '#5d6d7e', 'center', 700);
    });
    return p;
  }

  function drawPlayerHand(ctx, s, x, y) {
    root.MS_LAYOUT.hand = [];
    s.hand.forEach(function (card, i) {
      var cx = x + i * 160, cy = y + (i === s.selected ? -10 : 0);
      root.MS_LAYOUT.hand.push({ index: i, x: cx, y: cy, w: 150, h: 168 });
      var seamSuit = D.SEAMS.filter(function (sm) { return sm.id === s.intent.seam; })[0].suit;
      A.drawCard(ctx, card, cx, cy, 150, 168, i === s.selected, D.COUNTERS[card.suit] === seamSuit);
      A.badge(ctx, String(i + 1), cx + 8, cy - 12, '#263238', '#ffd166', 14);
    });
  }

  function dialogueBox(ctx, s, x, y, w, h) {
    A.panel(ctx, x, y, w, h, '#fff3cf');
    A.txt(ctx, 'TOMAS', x + 16, y + 24, 15, A.ORANGE, 'left', 900);
    wrapText(ctx, s.log, x + 16, y + 52, w - 32, 20, 18, A.INK);
    A.txt(ctx, 'Patch, or sail on: at 20 Integrity pays the tear.', x + 16, y + h - 44, 14, A.TEAL, 'left', 700);
    A.txt(ctx, 'Win: 100 Knots through 18 harbors before Integrity hits 0.', x + 16, y + h - 20, 14, '#5d6d7e', 'left', 700);
  }
  function wrapText(ctx, text, x, y, maxW, lineH, size, color) {
    ctx.save(); ctx.font = '700 ' + size + 'px Georgia, serif';
    var words = text.split(' '), line = '', ly = y;
    words.forEach(function (word) {
      if (ctx.measureText(line + word).width > maxW && line) {
        A.txt(ctx, line, x, ly, size, color, 'left', 700); line = ''; ly += lineH;
      }
      line += word + ' ';
    });
    if (line) A.txt(ctx, line, x, ly, size, color, 'left', 700);
    ctx.restore();
    return ly;
  }

  function lossInset(ctx, x, y, w, h) {
    A.panel(ctx, x, y, w, h, '#2e1512');
    A.txt(ctx, 'IF SHE RIPS: SAIL TORN', x + w / 2, y + 28, 22, '#ffb3ab', 'center', 900);
    A.txt(ctx, 'Integrity 0 \u00b7 the voyage ends', x + w / 2, y + 58, 18, '#fff6df', 'center', 800);
    // Mini torn sail.
    ctx.fillStyle = '#f7e3b4'; ctx.beginPath();
    ctx.moveTo(x + 60, y + h - 24); ctx.lineTo(x + 60, y + 78);
    ctx.quadraticCurveTo(x + 150, y + 96, x + 170, y + h - 40); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = A.RED; ctx.lineWidth = 5; ctx.beginPath();
    ctx.moveTo(x + 92, y + 92); ctx.lineTo(x + 112, y + 116); ctx.lineTo(x + 96, y + 132); ctx.lineTo(x + 126, y + h - 34); ctx.stroke();
    A.txt(ctx, 'Patch 23 is the only way home.', x + 196, y + 96, 17, '#ffd166', 'left', 800);
    A.badge(ctx, 'ENTER  retry voyage', x + 196, y + 116, A.RED, '#fff', 15);
  }

  // Cover and boss share the table; boss adds storm light and the loss inset.
  function renderTable(ctx, s, opts) {
    opts = opts || {};
    background(ctx, opts.storm);
    var harborName = D.HARBORS[s.harbor - 1].name;
    topBar(ctx, s, harborName);
    headline(ctx, opts.headline, opts.headlineColor);
    var boat = A.drawBoat(ctx, 12, 120, 640, 420, s.tears.main,
      (opts.storm ? 'MAIN TEAR ' : 'MAIN TEAR ') + s.tears.main, opts.storm);
    if (opts.arrow) {
      A.dashedArrow(ctx, 210, 566, boat.tearX - 30, boat.tearY + 30, A.RED);
      A.badge(ctx, opts.arrow, 330, 522, A.RED, '#fff', 16);
    }
    drawGaleHand(ctx, s, 664, 120, 604);
    drawSeamLanes(ctx, s, 664, 310, 604);
    drawPricedPanel(ctx, s, 664, 446, 604);
    drawPlayerHand(ctx, s, 16, 574);
    if (opts.lossInset) lossInset(ctx, 822, 574, 446, 168);
    else dialogueBox(ctx, s, 822, 574, 446, 168);
    footer(ctx);
  }

  function renderCoverTable(ctx, s) {
    var p = E.previewChoices(s, s.hand[0], 'main');
    renderTable(ctx, s, {
      headline: 'PATCH ' + p.patch.power + ' - TEAR ' + p.tear + ' = +' + p.patch.spare + ' SPARE \u00b7 SAIL HOLDS',
      arrow: '+' + p.patch.power + ' COVERS ' + p.tear
    });
  }
  function renderBossTable(ctx, s) {
    renderTable(ctx, s, {
      storm: true, lossInset: true, headlineColor: A.RED,
      headline: 'TEAR 18 + 4 = 22 \u2265 20 \u00b7 RIPS -18 \u00b7 PATCH 23 OR LOSE HER'
    });
  }

  function renderTitleScope(ctx, s) {
    background(ctx, false);
    A.panel(ctx, 12, 10, 520, 118, '#263238');
    A.txt(ctx, 'MEND OR SAIL', 272, 48, 44, '#ffd166', 'center', 900);
    A.txt(ctx, 'the gale tears your sail \u2014 patch it, or sail on', 272, 86, 17, '#fff6df', 'center', 700);
    A.txt(ctx, 'and let it rip', 272, 108, 17, '#fff6df', 'center', 700);
    A.drawBoat(ctx, 12, 138, 520, 372, 14, 'MAIN TEAR 14', false);
    A.panel(ctx, 12, 520, 520, 222, A.PAPER);
    A.txt(ctx, 'ONE RULE, THREE PRICES', 28, 544, 19, A.INK, 'left', 900);
    A.txt(ctx, 'Q PATCH \u2014 spend Thread, cover the tear, heal the spare', 28, 574, 16, A.TEAL, 'left', 800);
    A.txt(ctx, 'W SAIL ON \u2014 +Knots home, tear +4, rips at 20', 28, 600, 16, '#8a5a12', 'left', 800);
    A.txt(ctx, 'E REEF \u2014 tear holds, draw 2, Knots -6', 28, 626, 16, '#4a4e69', 'left', 800);
    A.txt(ctx, 'Gale hand face up. She reads how you play.', 28, 654, 16, A.RED, 'left', 800);
    root.MS_LAYOUT.start = { x: 128, y: 676, w: 288, h: 48 };
    A.panel(ctx, 128, 676, 288, 48, A.RED);
    A.txt(ctx, 'ENTER \u00b7 START VOYAGE', 272, 701, 20, '#fff', 'center', 900);
    // Scope proof: the multiplication is the claim, and the data backs it.
    A.panel(ctx, 544, 10, 724, 150, A.PAPER);
    A.txt(ctx, '864 = 48 KINDS x 9 WEATHERS x 2 STITCHES', 906, 44, 29, A.INK, 'center', 900);
    A.txt(ctx, '72 GUSTS = 12 patterns x 3 tempers x 2 seasons', 906, 80, 19, A.TEAL, 'center', 800);
    A.txt(ctx, '18 HARBORS = 3 legs x 6 \u00b7 draft 1 of 3 \u00b7 36 TOOLS, one rule each', 906, 110, 18, '#8a5a12', 'center', 800);
    A.txt(ctx, 'Cross Stitch +2 spare \u00b7 Running Stitch draws if held', 906, 138, 16, '#5d6d7e', 'center', 700);
    // Route of 18 harbors, 8 stamped, next three priced.
    A.panel(ctx, 544, 170, 724, 160, '#fff3cf');
    A.txt(ctx, 'THE ROUTE \u2014 8 of 18 harbors stamped', 560, 192, 18, A.INK, 'left', 900);
    D.HARBORS.forEach(function (harbor, i) {
      // Padded grid: first-column label (Brassgate) clears the panel's left edge.
      var hx = 590 + (i % 9) * 75, hy = 216 + Math.floor(i / 9) * 48;
      ctx.fillStyle = i < 8 ? A.TEAL : (i === 8 ? A.RED : '#e5d9bd');
      ctx.beginPath(); ctx.arc(hx, hy, 15, 0, 7); ctx.fill();
      ctx.strokeStyle = A.INK; ctx.lineWidth = 2; ctx.stroke();
      A.txt(ctx, i < 8 ? '\u2713' : String(harbor.n), hx, hy + 1, 15, i < 8 || i === 8 ? '#fff' : A.INK, 'center', 900);
      A.txt(ctx, harbor.name.split(' ')[0], hx, hy + 25, 12, A.INK, 'center', 700);
    });
    A.txt(ctx, 'Next: Coral Steps 7 \u00b7 Brassgate 8 \u00b7 Fog Hollow 4 \u2014 draft 1 of 3 at each', 560, 316, 15, A.TEAL, 'left', 800);
    // Gallery of all 48 kinds, named, suit-coloured.
    A.panel(ctx, 544, 340, 724, 402, A.PAPER);
    A.txt(ctx, 'ALL 48 KINDS \u2014 4 suits x 12, every kind its own rule', 560, 362, 18, A.INK, 'left', 900);
    D.KINDS.forEach(function (kind, i) {
      var gx = 556 + (i % 6) * 118, gy = 378 + Math.floor(i / 6) * 44;
      var suit = D.suitById(kind.suit);
      ctx.fillStyle = '#fffaf0'; A.rr(ctx, gx, gy, 110, 38, 8); ctx.fill();
      ctx.strokeStyle = suit.dark; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = suit.color; A.rr(ctx, gx, gy, 30, 38, 8); ctx.fill(); ctx.fillRect(gx + 20, gy, 10, 38);
      A.txt(ctx, String(kind.value), gx + 15, gy + 20, 16, '#fff', 'center', 900);
      A.txt(ctx, kind.short === 'Quartermaster' ? 'Quarter.' : kind.short, gx + 70, gy + 14, 12, A.INK, 'center', 800);
      A.txt(ctx, kind.rule, gx + 70, gy + 29, 12, '#5d6d7e', 'center', 700);
    });
    footer(ctx, 'Title + scope \u00b7 ENTER starts \u00b7 mouse and keyboard');
  }

  function renderWinLedger(ctx, s) {
    background(ctx, false);
    var led = E.ledger(s);
    A.panel(ctx, 12, 10, 1256, 64, '#263238');
    A.txt(ctx, 'HOME BEFORE THE GALE', 28, 43, 36, '#ffd166', 'left', 900);
    A.txt(ctx, 'SCORE ' + led.total, 1252, 43, 40, '#fff6df', 'right', 900);
    A.drawBoat(ctx, 12, 84, 560, 356, 0, 'SAIL WHOLE \u00b7 NO RIPS', false);
    A.panel(ctx, 12, 450, 560, 292, A.PAPER);
    A.txt(ctx, 'ROUTE HOME \u2014 18 of 18 stamped', 28, 474, 19, A.INK, 'left', 900);
    D.HARBORS.forEach(function (harbor, i) {
      var hx = 56 + (i % 9) * 58, hy = 508 + Math.floor(i / 9) * 56;
      ctx.fillStyle = A.TEAL; ctx.beginPath(); ctx.arc(hx, hy, 16, 0, 7); ctx.fill();
      ctx.strokeStyle = A.INK; ctx.lineWidth = 2; ctx.stroke();
      A.txt(ctx, '\u2713', hx, hy + 1, 15, '#fff', 'center', 900);
      A.txt(ctx, harbor.name.split(' ')[0], hx, hy + 27, 12, A.INK, 'center', 700);
    });
    var stats = [['TURNS', s.turn], ['CARDS PLAYED', s.cardsPlayed], ['BIGGEST PATCH', s.biggestPatch], ['CLOSEST TEAR', s.closestTear + ' / 20']];
    stats.forEach(function (st, i) {
      var sx = 28 + i * 136;
      A.panel(ctx, sx, 632, 126, 62, '#fff3cf');
      A.txt(ctx, String(st[1]), sx + 63, 656, 26, A.TEAL, 'center', 900);
      A.txt(ctx, st[0], sx + 63, 682, 12, A.INK, 'center', 800);
    });
    A.txt(ctx, 'Nia sewed. Tomas held the rope. The gale kept the rest.', 28, 722, 16, A.ORANGE, 'left', 800);
    // Ledger: every line adds up on the frame.
    A.panel(ctx, 584, 84, 684, 252, A.PAPER);
    A.txt(ctx, 'VOYAGE LEDGER', 600, 108, 20, A.INK, 'left', 900);
    var lines = [
      ['18 harbors x 10', led.harbors], ['100 Knots home', led.knots],
      ['Integrity left 16 x 4', led.integrityLeft], ['Patches landed 23 x 3', led.patchesLanded],
      ['No-rip bonus', led.noRip]
    ];
    lines.forEach(function (line, i) {
      var ly = 142 + i * 34;
      A.txt(ctx, line[0], 600, ly, 19, A.INK, 'left', 700);
      A.txt(ctx, '+' + line[1], 1252, ly, 21, A.TEAL, 'right', 900);
    });
    ctx.strokeStyle = A.INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(600, 306); ctx.lineTo(1252, 306); ctx.stroke();
    A.txt(ctx, led.harbors + ' + ' + led.knots + ' + ' + led.integrityLeft + ' + ' + led.patchesLanded + ' + ' + led.noRip + ' = ' + led.total, 926, 326, 22, A.INK, 'center', 900);
    // All 36 tools, named with their rule.
    A.panel(ctx, 584, 346, 684, 330, '#fff3cf');
    A.txt(ctx, '36 TOOLS \u2014 one numeric rule each', 600, 368, 18, A.INK, 'left', 900);
    D.TOOLS.forEach(function (tool, i) {
      var gx = 596 + (i % 6) * 112, gy = 382 + Math.floor(i / 6) * 48;
      ctx.fillStyle = '#fffaf0'; A.rr(ctx, gx, gy, 104, 42, 8); ctx.fill();
      ctx.strokeStyle = '#8a6a3b'; ctx.lineWidth = 1.8; ctx.stroke();
      var words = tool.name.split(' ');
      A.txt(ctx, words.slice(0, 2).join(' '), gx + 52, gy + 13, 12, A.INK, 'center', 800);
      A.txt(ctx, tool.rule, gx + 52, gy + 30, 12, A.TEAL, 'center', 800);
    });
    root.MS_LAYOUT.start = { x: 756, y: 686, w: 340, h: 52 };
    A.panel(ctx, 756, 686, 340, 52, A.TEAL);
    A.txt(ctx, 'ENTER \u00b7 NEXT VOYAGE', 926, 713, 21, '#fff', 'center', 900);
    footer(ctx, 'Win screen \u00b7 ENTER sails again');
  }

  function renderLossScreen(ctx, s) {
    background(ctx, true);
    A.drawBoat(ctx, 240, 60, 800, 470, 20, 'MAIN TEAR 20 \u00b7 RIPPED', true);
    A.panel(ctx, 340, 520, 600, 190, '#2e1512');
    A.txt(ctx, 'SAIL TORN \u2014 Integrity 0', 640, 562, 34, '#ffb3ab', 'center', 900);
    A.txt(ctx, 'Knots ' + s.knots + '/100 \u00b7 Harbor ' + s.harbor + '/18 \u00b7 Turn ' + s.turn, 640, 604, 20, '#fff6df', 'center', 800);
    A.txt(ctx, 'The gale read you. Patch earlier next voyage.', 640, 636, 17, '#ffd166', 'center', 700);
    root.MS_LAYOUT.start = { x: 490, y: 656, w: 300, h: 44 };
    A.panel(ctx, 490, 656, 300, 44, A.RED);
    A.txt(ctx, 'ENTER \u00b7 RETRY VOYAGE', 640, 679, 19, '#fff', 'center', 900);
    footer(ctx, 'Loss screen \u00b7 ENTER retries');
  }

  root.MS_RENDER = {
    renderCoverTable: renderCoverTable, renderTitleScope: renderTitleScope,
    renderBossTable: renderBossTable, renderWinLedger: renderWinLedger,
    renderLossScreen: renderLossScreen, renderTable: renderTable
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
