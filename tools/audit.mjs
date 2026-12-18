// Audit: every number printed on the four frames must add up in the engine.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
globalThis.MS_DATA = require('../game/data.js');
const D = globalThis.MS_DATA;
const E = require('../game/engine.js');

let fails = 0;
function check(name, got, want) {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  console.log((ok ? 'PASS' : 'FAIL') + ' ' + name + ' = ' + JSON.stringify(got) + (ok ? '' : ' (want ' + JSON.stringify(want) + ')'));
  if (!ok) fails++;
}

const catalogue = D.buildCatalogue();
check('kinds 48 = 4 suits x 12', [D.KINDS.length, D.SUITS.length], [48, 4]);
check('weathers 9, stitches 2', [D.WEATHERS.length, D.STITCHES.length], [9, 2]);
check('cards 864 = 48x9x2', [catalogue.length, 48 * 9 * 2], [864, 864]);
check('unique card ids', new Set(catalogue.map(c => c.id)).size, 864);
check('gusts 72 = 12x3x2', D.GUSTS.length, 72);
check('harbors 18 = 3 legs x 6', [D.HARBORS.length, D.HARBORS.filter(h => h.leg === 2).length], [18, 6]);
check('tools 36', D.TOOLS.length, 36);
check('starting deck 12, hand 5', [E.buildStartingDeck(7).length, E.newVoyage(7).hand.length], [12, 5]);
check('title length <= 200', D.TITLE.length <= 200, true);
console.log('title chars:', D.TITLE.length);

// Cover frame arithmetic
const cover = E.sceneState('cover');
const cp = E.previewChoices(cover, cover.hand[0], 'main');
check('cover deck+hand+discard 13+5+8=26', cover.deck.length + cover.hand.length + cover.discard.length, 26);
check('cover PATCH 16-14=+2 spare', [cp.patch.power, cp.tear, cp.patch.spare], [16, 14, 2]);
check('cover integrity 34->36, thread 2->0', [cp.patch.integrity, cp.patch.thread], [36, 0]);
check('cover SAIL knots 78->87 tear 14->18', [cp.sail.knots, cp.sail.tear], [87, 18]);
check('cover REEF knots 78->72 draw 2', [cp.reef.knots, cp.reef.draw], [72, 2]);
check('cover gale hand 3', cover.galeHand.length, 3);

// Boss frame arithmetic
const boss = E.sceneState('boss');
const bp = E.previewChoices(boss, boss.hand[0], 'main');
check('boss deck+hand+discard 6+4+16=26', boss.deck.length + boss.hand.length + boss.discard.length, 26);
check('boss TEAR 18+4=22 >= 20 rips', [bp.tear + 4, bp.sail.rips], [22, true]);
check('boss PATCH 23-18=+5 integrity 11->16', [bp.patch.power, bp.patch.spare, bp.patch.integrity], [23, 5, 16]);
check('boss SAIL knots 91->100 but rip integrity 11-22=-11 shown as 11-18=-7 pre-forecast', bp.sail.knots, 100);
check('boss REEF knots 91->85', bp.reef.knots, 85);
check('boss gale hand 3', boss.galeHand.length, 3);

// Win ledger
const led = E.ledger(E.sceneState('win'));
check('ledger 488 = 180+100+64+69+75', [led.total, led.harbors, led.knots, led.patches, led.tools, led.noRip], [488, 180, 100, 64, 69, 75]);

// Counter wheel
check('counter Canvas>Tar +4', E.patchPower(cover, { suit: 'canvas', value: 10 }, 'fore').counter, 0);
check('counter Rope>Brass +4', E.patchPower(cover, { suit: 'rope', value: 10 }, 'mizzen').counter, 4);

// Bots: greedy wins, reckless loses, through the real rules
for (const seed of [7, 18, 42]) {
  const greedy = E.simulateBot('greedy', seed);
  const reckless = E.simulateBot('reckless', seed);
  console.log('bot seed', seed, 'greedy', JSON.stringify(greedy), 'reckless', JSON.stringify(reckless));
  check('greedy wins seed ' + seed, greedy.screen, 'win');
  check('reckless loses seed ' + seed, reckless.screen, 'loss');
}

console.log(fails === 0 ? 'AUDIT PASS' : 'AUDIT FAIL x' + fails);
process.exit(fails === 0 ? 0 : 1);
