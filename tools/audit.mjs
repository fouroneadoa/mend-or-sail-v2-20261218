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

// Selected-card breakdowns printed on the panel must sum to the card value
const cc = cover.hand[0], bc = boss.hand[0];
check('cover Sailmaker 12+3 patch incl.+1 dawn=16', [cc.short, cc.baseValue + cc.ruleBonus + cc.weatherBonus, cc.value, cc.rule], ['Sailmaker', 16, 16, 'patch+3 incl.']);
check('boss Captain 17+5 patch incl.+1 dawn=23', [bc.short, bc.baseValue + bc.ruleBonus + bc.weatherBonus, bc.value, bc.rule], ['Captain', 23, 23, 'patch+5 incl.']);
check('cover panel 12+3+1-14=+2, integrity 34->36', [cc.baseValue + cc.ruleBonus + cc.weatherBonus - cp.tear, cp.patch.integrity], [2, 36]);
check('boss panel 17+5+1-18=+5, integrity 11->16', [bc.baseValue + bc.ruleBonus + bc.weatherBonus - bp.tear, bp.patch.integrity], [5, 16]);

// Win ledger: labels match factors, total unchanged
const win = E.sceneState('win');
const led = E.ledger(win);
check('ledger 488 = 180+100+64+69+75', [led.total, led.harbors, led.knots, led.integrityLeft, led.patchesLanded, led.noRip], [488, 180, 100, 64, 69, 75]);
check('ledger factors: integrity left 16x4=64, patches landed 23x3=69', [win.integrity, win.patchCount, led.integrityLeft, led.patchesLanded], [16, 23, 64, 69]);

// Counter wheel: ALL four pairs must really pay +4 (fail if any is 0),
// reverse/non-pairs pay 0, and the three seam-realizable pairs route
// through patchPower (fore=rope, main=canvas, mizzen=brass).
for (const [atk, def] of [['canvas', 'tar'], ['tar', 'rope'], ['rope', 'brass'], ['brass', 'canvas']]) {
  check(`counter ${atk}>${def} +4`, E.counterBonus(atk, def), 4);
  check(`counter ${def}>${atk} +0 (reverse)`, E.counterBonus(def, atk), 0);
}
check('patchPower tar vs fore(rope) +4', E.patchPower(cover, { suit: 'tar', value: 10 }, 'fore'), { total: 14, counter: 4 });
check('patchPower brass vs main(canvas) +4', E.patchPower(cover, { suit: 'brass', value: 10 }, 'main'), { total: 14, counter: 4 });
check('patchPower rope vs mizzen(brass) +4', E.patchPower(cover, { suit: 'rope', value: 10 }, 'mizzen'), { total: 14, counter: 4 });
check('patchPower canvas vs main(canvas) +0', E.patchPower(cover, { suit: 'canvas', value: 10 }, 'main'), { total: 10, counter: 0 });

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
