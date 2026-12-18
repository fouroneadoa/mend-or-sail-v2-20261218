# Mend or Sail

[![make.fun competition](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/fouroneadoa/mend-or-sail-v2-20261218/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/fouroneadoa/mend-or-sail-v2-20261218/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

The gale tears your sail. Every turn it tears a named seam (+4 forecast), and
you choose one priced move: **PATCH** the tear with Thread and heal the spare,
**SAIL ON** for Knots home while the tear grows, or **REEF** to hold the tear
and draw. At 20 the sail rips and Integrity pays the whole tear. Reach 100
Knots through 18 harbors before Integrity hits 0.

- 864 cards = 48 kinds (4 suits x 12) x 9 weathers x 2 stitches
- 72 gusts = 12 patterns x 3 tempers x 2 seasons; the Gale's hand is face up
  and her intent reads how you play
- 18 harbors in 3 legs, draft 1 of 3; 36 tools with one numeric rule each
- Counter wheel: Canvas > Tar > Rope > Brass > Canvas (+4)
- Mouse and keyboard (1-5, Q/W/E, Space, Enter, M for sound), no network

Play: open `game/index.html` in a desktop browser, or serve the folder with
any static HTTP server. Hand in with `MAKEFUN_OUTPUT_DIR=out node main.ts`.
Audit the numbers with `node tools/audit.mjs`.
