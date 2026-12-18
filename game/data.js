// Mend or Sail data: every counted thing in the game lives here as real rows.
// 864 cards = 48 kinds x 9 weathers x 2 stitches. 72 gusts = 12 x 3 x 2.
// 18 harbors in 3 legs of 6. 36 tools, each with one numeric rule.
(function (root) {
  'use strict';

  var SUITS = [
    { id: 'canvas', name: 'Canvas', color: '#e8b64c', dark: '#8a5a12', icon: 'sail' },
    { id: 'tar', name: 'Tar', color: '#4a4e69', dark: '#23263a', icon: 'drop' },
    { id: 'rope', name: 'Rope', color: '#2a9d8f', dark: '#14524a', icon: 'knot' },
    { id: 'brass', name: 'Brass', color: '#e76f51', dark: '#8c3a22', icon: 'ring' }
  ];
  // Counter wheel: Canvas > Tar > Rope > Brass > Canvas, worth +4 when it bites.
  var COUNTERS = { canvas: 'tar', tar: 'rope', rope: 'brass', brass: 'canvas' };
  var COUNTER_BONUS = 4;

  var SEAMS = [
    { id: 'fore', name: 'FORE', suit: 'rope', rule: 'Tear +4, but REEF here draws +1 extra' },
    { id: 'main', name: 'MAIN', suit: 'canvas', rule: 'Tear +4, rips at 20, SAIL ON pays +2 Knots' },
    { id: 'mizzen', name: 'MIZZEN', suit: 'brass', rule: 'Tear +4, PATCH here refunds 1 Thread' }
  ];

  // 12 ranks per suit; each kind carries its own numeric rule.
  var RANKS = [
    ['Scrap', 6, 1, 'patch+0'], ['Offcut', 7, 1, 'sail+1'], ['Patchwork', 8, 1, 'heal+1'],
    ['Stitcher', 9, 1, 'thread+1'], ['Mender', 10, 2, 'patch+2'], ['Rigger', 11, 1, 'draw1'],
    ['Sailmaker', 12, 2, 'patch+3'], ['Caulker', 13, 2, 'tear-2'], ['Bosun', 14, 2, 'sail+3'],
    ['Quartermaster', 15, 2, 'heal+3'], ['First Mate', 16, 2, 'counter+2'], ['Captain', 17, 3, 'patch+5']
  ];
  var KINDS = [];
  SUITS.forEach(function (suit) {
    RANKS.forEach(function (r, i) {
      KINDS.push({
        id: suit.id + '-' + (i + 1), suit: suit.id, rank: i + 1,
        name: suit.name + ' ' + r[0], short: r[0], value: r[1], cost: r[2], rule: r[3]
      });
    });
  });

  var WEATHERS = [
    { id: 'dawn-calm', name: 'Dawn Calm', patch: 1, sail: 0 },
    { id: 'salt-rain', name: 'Salt Rain', patch: -1, sail: 1 },
    { id: 'golden-hour', name: 'Golden Hour', patch: 2, sail: 0 },
    { id: 'cross-swell', name: 'Cross Swell', patch: 0, sail: 2 },
    { id: 'thin-fog', name: 'Thin Fog', patch: 0, sail: -1 },
    { id: 'warm-trade', name: 'Warm Trade', patch: 1, sail: 2 },
    { id: 'cold-snap', name: 'Cold Snap', patch: -2, sail: 0 },
    { id: 'spindrift', name: 'Spindrift', patch: 2, sail: -1 },
    { id: 'harbor-bell', name: 'Harbor Bell', patch: 0, sail: 1 }
  ];

  var STITCHES = [
    { id: 'cross', name: 'Cross Stitch', rule: '+2 spare when a patch covers', spare: 2, draw: 0 },
    { id: 'running', name: 'Running Stitch', rule: 'draw 1 if you hold it a turn', spare: 0, draw: 1 }
  ];

  // The full 864-card catalogue, generated from the three axes above.
  function buildCatalogue() {
    var cards = [];
    KINDS.forEach(function (kind) {
      WEATHERS.forEach(function (weather) {
        STITCHES.forEach(function (stitch) {
          cards.push({
            id: kind.id + '/' + weather.id + '/' + stitch.id,
            kind: kind.id, suit: kind.suit, name: kind.name, short: kind.short,
            value: kind.value + weather.patch, sail: 5 + weather.sail,
            cost: kind.cost, rule: kind.rule,
            weather: weather.id, weatherName: weather.name,
            stitch: stitch.id, stitchName: stitch.name,
            spareBonus: stitch.spare, holdDraw: stitch.draw
          });
        });
      });
    });
    return cards;
  }

  var GUST_PATTERNS = ['Seam Ripper', 'Crosswind Snatch', 'Reef Thief', 'Thread Cutter',
    'Bell Ringer', 'Salt Bite', 'Canvas Shredder', 'Rope Frayer', 'Brass Breaker',
    'Tar Splitter', 'Harbor Howler', 'Mother Gale'];
  var GUST_TEMPERS = [
    { id: 'sly', name: 'Sly', tear: 3, text: 'slips under your needle' },
    { id: 'bold', name: 'Bold', tear: 4, text: 'tears where you look away' },
    { id: 'furious', name: 'Furious', tear: 5, text: 'comes back for the same seam' }
  ];
  var GUST_SEASONS = [
    { id: 'spring', name: 'Spring', cost: 1 }, { id: 'autumn', name: 'Autumn', cost: 2 }
  ];
  var GUSTS = [];
  GUST_PATTERNS.forEach(function (pattern, pi) {
    GUST_TEMPERS.forEach(function (temper) {
      GUST_SEASONS.forEach(function (season) {
        GUSTS.push({
          id: 'gust-' + (GUSTS.length + 1), name: pattern, temper: temper.name,
          season: season.name, tear: temper.tear + (pi >= 10 ? 2 : 0),
          cost: season.cost, seam: SEAMS[(pi + temper.tear) % 3].id,
          intent: 'OLD GALE ' + temper.text.toUpperCase()
        });
      });
    });
  });

  var HARBOR_NAMES = ['First Light', 'Gullmarket', 'Tarstrand', 'Bell Quay', 'Ropewalk', 'Low Lantern',
    'Saltmarsh', 'Keel Row', 'Coral Steps', 'Brassgate', 'Fog Hollow', 'Tide Chapel',
    'Canvas Court', 'North Reef', 'Ember Dock', 'Widow Rock', 'Last Bell', 'Mother Gale'];
  var HARBORS = HARBOR_NAMES.map(function (name, i) {
    return {
      n: i + 1, name: name, leg: Math.floor(i / 6) + 1,
      knots: 10, draft: 'draft 1 of 3', price: 4 + (i % 5),
      weather: WEATHERS[i % 9].name
    };
  });

  var TOOL_ROWS = [
    ['Bone Needle', 'patch+2'], ['Waxed Thread', 'thread+1'], ['Tar Pot', 'tear-2'],
    ['Brass Thimble', 'heal+2'], ['Spare Canvas', 'patch+3'], ['Rope Knife', 'sail+2'],
    ['Harbor Chart', 'draw+1'], ['Storm Lantern', 'intent shown'], ['Gull Feather', 'reef+1'],
    ['Iron Ring', 'counter+1'], ['Sail Palm', 'patch+2'], ['Pitch Brush', 'heal+1'],
    ['Knot Board', 'sail+1'], ['Tide Bell', 'thread+1'], ['Canvas Awl', 'patch+4'],
    ['Salt Gloves', 'cost-1'], ['Reef Hook', 'reef draw+1'], ['Wind Vane', 'weather+1'],
    ['Mending Kit', 'heal+3'], ['Oak Mallet', 'tear-3'], ['Linen Roll', 'patch+3'],
    ['Copper Rivet', 'counter+2'], ['Fog Horn', 'gale-1'], ['Anchor Charm', 'integrity+5'],
    ['Thread Spool', 'thread+2'], ['Patch Press', 'spare+2'], ['Gale Net', 'gale-2'],
    ['Harbor Pass', 'draft+1'], ['Sun Compass', 'sail+3'], ['Storm Sail', 'rip-4'],
    ['Nia\u2019s Needle', 'patch+5'], ['Tomas\u2019 Rope', 'sail+4'], ['Coral Pin', 'heal+4'],
    ['Mother\u2019s Bell', 'intent+draw'], ['First Light Lamp', 'draw+2'], ['Home Pennant', 'knots+5']
  ];
  var TOOLS = TOOL_ROWS.map(function (r, i) { return { id: 'tool-' + (i + 1), name: r[0], rule: r[1] }; });

  var TITLE = 'MEND OR SAIL: the gale tears your sail \u2014 patch the tear or sail on and let it rip \u2014 864 cards, 72 gusts, 18 harbors, 36 tools';
  var RULE_LINE = 'Patch the tear, or sail on and let it rip: at 20 the sail tears and Integrity pays the tear.';
  var SCOPE_LINE = '864 CARDS \u00b7 72 GUSTS \u00b7 18 HARBORS \u00b7 36 TOOLS';

  var api = {
    SUITS: SUITS, COUNTERS: COUNTERS, COUNTER_BONUS: COUNTER_BONUS, SEAMS: SEAMS,
    KINDS: KINDS, WEATHERS: WEATHERS, STITCHES: STITCHES, buildCatalogue: buildCatalogue,
    GUSTS: GUSTS, HARBORS: HARBORS, TOOLS: TOOLS,
    TITLE: TITLE, RULE_LINE: RULE_LINE, SCOPE_LINE: SCOPE_LINE,
    suitById: function (id) { return SUITS.filter(function (s) { return s.id === id; })[0]; },
    kindById: function (id) { return KINDS.filter(function (k) { return k.id === id; })[0]; }
  };
  root.MS_DATA = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
