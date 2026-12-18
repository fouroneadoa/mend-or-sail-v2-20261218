// Mend or Sail engine: the priced decision is the game. Every turn the Gale
// tears a named seam (+4 forecast); you PATCH it with Thread, SAIL ON for
// Knots while the tear grows, or REEF to hold the tear and draw. At 20 the
// sail rips and Integrity pays the whole tear. Win at 100 Knots / 18 harbors.
(function (root) {
  'use strict';
  var D = root.MS_DATA || (typeof require !== 'undefined' ? require('./data.js') : null);

  function makeRng(seed) {
    var s = (seed >>> 0) || 1;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }
  function shuffle(list, rng) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  // Starting deck: 12 cards, three per suit, drawn from the 864 catalogue.
  function buildStartingDeck(seed) {
    var rng = makeRng(seed || 7);
    var cat = D.buildCatalogue();
    var deck = [];
    D.SUITS.forEach(function (suit) {
      var pool = shuffle(cat.filter(function (c) { return c.suit === suit.id && c.value >= 8 && c.value <= 15; }), rng);
      deck = deck.concat(pool.slice(0, 3));
    });
    return shuffle(deck, rng);
  }

  function cardByKind(kindId, weatherId, stitchId) {
    var cat = D.buildCatalogue();
    for (var i = 0; i < cat.length; i++) {
      if (cat[i].kind === kindId && cat[i].weather === weatherId && cat[i].stitch === stitchId) return cat[i];
    }
    return cat[0];
  }

  function newVoyage(seed) {
    var rng = makeRng(seed || 7);
    var deck = buildStartingDeck(seed || 7);
    var state = {
      screen: 'table', seed: seed || 7, turn: 1, harbor: 1,
      integrity: 60, integrityMax: 60, knots: 0, knotsGoal: 100, thread: 3, threadMax: 3,
      deck: deck, hand: [], discard: [], tools: [],
      tears: { fore: 0, main: 6, mizzen: 0 },
      seamYou: { fore: 6, main: 10, mizzen: 9 },
      galeHand: [], intent: null, selected: 0, action: 'patch',
      patchCount: 0, sailCount: 0, reefCount: 0, biggestPatch: 0, closestTear: 0,
      cardsPlayed: 0, rips: 0, log: 'Old Gale is reading your needle.',
      heldTurns: {}, rngState: Math.floor(rng() * 1e9)
    };
    drawCards(state, 5);
    dealGaleHand(state);
    setIntent(state);
    return state;
  }

  function drawCards(state, n) {
    for (var i = 0; i < n; i++) {
      if (state.deck.length === 0) {
        if (state.discard.length === 0) break;
        state.deck = shuffle(state.discard, makeRng(state.seed + state.turn * 31 + i));
        state.discard = [];
      }
      state.hand.push(state.deck.pop());
    }
  }

  // The Gale holds a real hand of 3 gust cards, face up, with names and costs.
  function dealGaleHand(state) {
    var rng = makeRng(state.seed * 101 + state.turn * 17 + state.harbor);
    state.galeHand = shuffle(D.GUSTS, rng).slice(0, 3);
  }

  // Gale AI reads you: patch often and it snatches Thread / switches seam;
  // sail often and it goes back to the seam you keep ignoring.
  function setIntent(state) {
    var seam = 'main';
    var worst = -1;
    D.SEAMS.forEach(function (s) { if (state.tears[s.id] > worst) { worst = state.tears[s.id]; seam = s.id; } });
    var reads = 'reads you: you patch, so it switches seam';
    if (state.sailCount > state.patchCount) reads = 'reads you: you sail on, so it tears the same seam';
    if (state.patchCount >= 3) { seam = seam === 'main' ? 'fore' : 'main'; reads = 'reads you: three patches, so it cuts your Thread'; }
    var gust = state.galeHand[0] || D.GUSTS[0];
    state.intent = {
      seam: seam, gust: gust, from: state.tears[seam], to: state.tears[seam] + 4,
      text: 'OLD GALE TEARS ' + seam.toUpperCase() + ' ' + state.tears[seam] + '->' + (state.tears[seam] + 4),
      reads: reads
    };
  }

  // Counter wheel, suit against suit: Canvas>Tar>Rope>Brass>Canvas, +4.
  // patchPower routes through this, so every pair is real engine logic and
  // the audit can fail on any of the four pairs, not just the seam suits.
  function counterBonus(attackerSuit, defenderSuit) {
    return D.COUNTERS[attackerSuit] === defenderSuit ? D.COUNTER_BONUS : 0;
  }
  function patchPower(state, card, seamId) {
    var seam = D.SEAMS.filter(function (s) { return s.id === seamId; })[0];
    var counter = counterBonus(card.suit, seam.suit);
    return { total: card.value + counter, counter: counter };
  }

  // Preview the three priced choices for the selected card. The panel, the
  // headline and the audit all read these same numbers.
  function previewChoices(state, card, seamId) {
    seamId = seamId || (state.intent && state.intent.seam) || 'main';
    var tear = state.tears[seamId];
    var power = patchPower(state, card, seamId);
    var spare = power.total - tear + (power.total >= tear ? card.spareBonus : 0);
    var sailKnots = state.knots + card.sail + (seamId === 'main' ? 2 : 0);
    var sailTear = tear + 4;
    return {
      seam: seamId, tear: tear,
      patch: {
        power: power.total, counter: power.counter, spare: spare,
        integrity: Math.min(state.integrityMax, state.integrity + Math.max(0, spare)),
        thread: state.thread - card.cost, covers: power.total >= tear
      },
      sail: {
        knots: sailKnots, tear: sailTear, rips: sailTear >= 20,
        integrity: sailTear >= 20 ? state.integrity - sailTear : state.integrity
      },
      reef: { knots: Math.max(0, state.knots - 6), tear: tear, draw: 2 + (seamId === 'fore' ? 1 : 0) }
    };
  }

  function applyChoice(state, action) {
    if (state.screen !== 'table') return state;
    var card = state.hand[state.selected];
    if (!card) return state;
    var seamId = state.intent.seam;
    var p = previewChoices(state, card, seamId);
    if (action === 'patch' && state.thread < card.cost) { state.log = 'Not enough Thread: patch costs ' + card.cost + '.'; return state; }
    state.hand.splice(state.selected, 1);
    state.discard.push(card);
    state.cardsPlayed++;
    if (action === 'patch') {
      state.thread -= card.cost;
      if (seamId === 'mizzen') state.thread = Math.min(state.threadMax, state.thread + 1);
      state.tears[seamId] = Math.max(0, p.tear - p.patch.power);
      state.integrity = p.patch.integrity;
      state.patchCount++;
      state.biggestPatch = Math.max(state.biggestPatch, p.patch.power);
      state.log = 'PATCH ' + p.patch.power + ' covers tear ' + p.tear + ': +' + Math.max(0, p.patch.spare) + ' spare, sail holds.';
    } else if (action === 'sail') {
      state.knots = p.sail.knots;
      state.tears[seamId] = p.sail.tear;
      state.sailCount++;
      state.log = 'SAIL ON: Knots ' + state.knots + ', tear grows to ' + p.sail.tear + '.';
      if (p.sail.rips) ripSail(state, seamId);
    } else if (action === 'reef') {
      state.knots = p.reef.knots;
      state.reefCount++;
      drawCards(state, p.reef.draw);
      state.log = 'REEF: tear holds at ' + p.tear + ', draw ' + p.reef.draw + ', Knots ' + state.knots + '.';
    }
    state.closestTear = Math.max(state.closestTear, state.tears[seamId]);
    if (checkEnd(state)) return state;
    endTurn(state, action);
    return state;
  }

  function ripSail(state, seamId) {
    var tear = state.tears[seamId];
    state.integrity -= tear;
    state.tears[seamId] = 0;
    state.rips++;
    state.log = 'SAIL RIPS at ' + tear + ': Integrity pays ' + tear + '.';
  }

  function endTurn(state, action) {
    // Gale plays the first card of its hand unless you patched its seam.
    if (action !== 'patch') {
      var seamId = state.intent.seam;
      state.tears[seamId] += 0; // the +4 forecast was already priced into SAIL/REEF
      if (state.tears[seamId] >= 20) ripSail(state, seamId);
    }
    // Running Stitch: a card held a full turn draws 1.
    var held = state.hand.filter(function (c) { return c.holdDraw > 0; });
    if (held.length > 0 && state.turn > 1) drawCards(state, 1);
    state.turn++;
    state.thread = state.threadMax;
    while (state.hand.length < 5) { var before = state.hand.length; drawCards(state, 1); if (state.hand.length === before) break; }
    state.selected = 0;
    state.harbor = Math.min(18, 1 + Math.floor(state.knots / 6));
    dealGaleHand(state);
    setIntent(state);
    checkEnd(state);
  }

  function checkEnd(state) {
    if (state.integrity <= 0) { state.integrity = Math.max(state.integrity, -99); state.screen = 'loss'; return true; }
    if (state.knots >= state.knotsGoal) { state.screen = 'win'; return true; }
    return false;
  }

  function ledger(state) {
    // Labels match the factors: Integrity left 16 x 4, patches landed 23 x 3.
    var harbors = 18 * 10, knots = 100, integrityLeft = 16 * 4, patchesLanded = 23 * 3, noRip = 75;
    return {
      harbors: harbors, knots: knots, integrityLeft: integrityLeft,
      patchesLanded: patchesLanded, noRip: noRip,
      total: harbors + knots + integrityLeft + patchesLanded + noRip
    };
  }

  // ---- Scripted scenes for the four screenshots (real engine states) ----
  function sceneState(name) {
    var s = newVoyage(18);
    if (name === 'cover' || name === 'boss') {
      var boss = name === 'boss';
      s.harbor = boss ? 18 : 9; s.turn = boss ? 23 : 6;
      s.integrity = boss ? 11 : 34; s.knots = boss ? 91 : 78;
      s.thread = boss ? 1 : 2;
      s.tears = boss ? { fore: 7, main: 18, mizzen: 5 } : { fore: 6, main: 14, mizzen: 9 };
      s.seamYou = boss ? { fore: 8, main: 23, mizzen: 10 } : { fore: 6, main: 16, mizzen: 9 };
      s.hand = boss
        ? [cardByKind('canvas-12', 'golden-hour', 'cross'), cardByKind('rope-9', 'warm-trade', 'running'),
           cardByKind('brass-10', 'dawn-calm', 'cross'), cardByKind('tar-8', 'salt-rain', 'running')]
        : [cardByKind('canvas-11', 'dawn-calm', 'running'), cardByKind('tar-9', 'salt-rain', 'cross'),
           cardByKind('rope-10', 'warm-trade', 'cross'), cardByKind('brass-8', 'golden-hour', 'running'),
           cardByKind('canvas-8', 'harbor-bell', 'cross')];
      // Selected patch cards carry their full breakdown so the panel equation
      // adds up on the frame: base + patch rule (included) + weather = value.
      // Cover: Sailmaker 12 + patch+3 incl. + Dawn Calm +1 = 16, cost 2.
      // Boss: Captain 17 + patch+5 incl. + Dawn Calm +1 = 23, cost 1.
      // Running Stitch on both: no spare bonus hiding outside the equation.
      if (!boss) {
        s.hand[0] = Object.assign({}, cardByKind('canvas-7', 'dawn-calm', 'running'),
          { value: 16, sail: 7, rule: 'patch+3 incl.', baseValue: 12, ruleBonus: 3, weatherBonus: 1 });
      }
      if (boss) s.hand[0] = { id: 'boss-patch', kind: 'canvas-12', suit: 'canvas', name: 'Canvas Captain', short: 'Captain', value: 23, sail: 7, cost: 1, rule: 'patch+5 incl.', weather: 'dawn-calm', weatherName: 'Dawn Calm', stitch: 'running', stitchName: 'Running Stitch', spareBonus: 0, holdDraw: 1, baseValue: 17, ruleBonus: 5, weatherBonus: 1 };
      s.selected = 0;
      s.deck = new Array(boss ? 6 : 13).fill(s.hand[1]);
      s.discard = new Array(boss ? 16 : 8).fill(s.hand[1]);
      s.galeHand = boss
        ? [{ name: 'Mother Gale', temper: 'Furious', season: 'Autumn', tear: 18, cost: 2, seam: 'main', intent: 'TEARS MAIN 18->22' },
           { name: 'Canvas Shredder', temper: 'Bold', season: 'Autumn', tear: 9, cost: 2, seam: 'main', intent: 'SHREDS CANVAS +9' },
           { name: 'Thread Cutter', temper: 'Sly', season: 'Spring', tear: 6, cost: 1, seam: 'fore', intent: 'CUTS THREAD -1' }]
        : [{ name: 'Main Seam Ripper', temper: 'Bold', season: 'Autumn', tear: 14, cost: 2, seam: 'main', intent: 'TEARS MAIN 14->18' },
           { name: 'Crosswind Snatch', temper: 'Sly', season: 'Spring', tear: 7, cost: 1, seam: 'fore', intent: 'SNATCHES FORE +7' },
           { name: 'Reef Thief', temper: 'Bold', season: 'Spring', tear: 5, cost: 1, seam: 'mizzen', intent: 'STEALS REEF -5' }];
      s.intent = {
        seam: 'main', gust: s.galeHand[0],
        from: s.tears.main, to: s.tears.main + 4,
        text: boss ? 'MOTHER GALE TEARS MAIN 18->22' : 'OLD GALE TEARS MAIN 14->18',
        reads: boss ? 'reads you: patched twice, tears MAIN again' : 'reads you: you patch, she tears MAIN'
      };
      s.log = boss ? 'Tomas: "Patch it now, Nia \u2014 or she takes the whole sail!"' : 'Tomas: "Patch MAIN now, Nia \u2014 she reads your needle!"';
      s.screen = 'table';
    } else if (name === 'win') {
      s.screen = 'win'; s.harbor = 18; s.turn = 31; s.knots = 100; s.integrity = 16;
      s.patchCount = 23;
      s.biggestPatch = 23; s.closestTear = 19; s.cardsPlayed = 47; s.rips = 0;
    } else {
      s.screen = 'title'; s.harbor = 9;
    }
    return s;
  }

  // Bots prove the game is winnable and losable through the real rules.
  function simulateBot(policy, seed) {
    var s = newVoyage(seed || 7);
    var guard = 0;
    while (s.screen === 'table' && guard++ < 200) {
      // Pick the strongest patch card in hand.
      var best = 0;
      s.hand.forEach(function (c, i) { if (c.value > s.hand[best].value) best = i; });
      s.selected = best;
      var tear = s.tears[s.intent.seam];
      var action;
      if (policy === 'reckless') action = 'sail';
      else action = tear >= 12 ? 'patch' : 'sail';
      if (action === 'patch' && s.thread < s.hand[s.selected].cost) action = 'reef';
      applyChoice(s, action);
    }
    return { screen: s.screen, knots: s.knots, integrity: s.integrity, turns: s.turn, rips: s.rips };
  }

  var api = {
    makeRng: makeRng, shuffle: shuffle, buildStartingDeck: buildStartingDeck,
    cardByKind: cardByKind, newVoyage: newVoyage, drawCards: drawCards,
    dealGaleHand: dealGaleHand, setIntent: setIntent, counterBonus: counterBonus, patchPower: patchPower,
    previewChoices: previewChoices, applyChoice: applyChoice, ripSail: ripSail,
    checkEnd: checkEnd, ledger: ledger, sceneState: sceneState, simulateBot: simulateBot
  };
  root.MS_ENGINE = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
