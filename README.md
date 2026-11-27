# Turkey Escape — Gobble's Great Escape (v3)

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/KaiserHxZ/turkey-escape-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard)
[![reward](https://make.fun/badge/turkey-run-game-01/KaiserHxZ/turkey-escape-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

Entry for the [make.fun bounty "Make the best turkey escape game"](https://make.fun/bounty/turkey-run-game-01) — $250 USDC shared by the 20 best entries. You are Gobble, a turkey escaping becoming Thanksgiving dinner: run, jump and hide through **6 stages** (Farmyard, Cornfield, Old Barn, Autumn Woods, Farmhouse Kitchen, Freedom Gate) while the farmer chases, searches and corners you, dodging **hot ovens** and **falling and thrown carving knives**, to reach the Freedom Gate.

## Numbers

- **6 stages**, growing harder: knives fall closer together (520 → 330 units) and ovens grow 1 → 3 per stage
- **9 named systems**: run/jump, hide-in-hay, farmer chase AI (patrol/chase/sprint/search), farmer alert meter, falling knives, thrown knives, oven heat cycles, corn + feather pickups, score/distance/lives HUD
- **3 lives**, 2s invulnerability after a hit, level bonus +100, corn +10, feather +25
- **3 playable variants** (`?variant=1` Dash, `?variant=2` Stealth, `?variant=3` Escape — the shipped default)
- **0 network requests, 0 assets, 0 libraries**: one canvas, hand-drawn shapes, procedural Web Audio sound
- **Deterministic**: `?seed=N` rebuilds the same stages; the same seed + inputs always play the same run

## Play

Open `game/index.html` in a desktop browser (or `node serve.ts`, then http://localhost:8080). No build step, no network.

| Key / mouse | Action |
|---|---|
| ← → or A / D | Run left / right |
| ↑ / W / Space / click | Jump (click also starts and restarts) |
| ↓ / S, standing still by a hay bale | Hide — the farmer loses your trail |
| P / Esc | Pause |
| R | Restart |
| M | Sound on/off |

HUD: score, distance, lives, stage name + progress bar, corn count, and the farmer alert meter. Get spotted and the farmer sprints; hide in the hay and the alert falls while he searches. Reach the gate at the end of stage 6 to escape; lose all 3 lives and you are caught — press Space to run again.

## Files

- `game/index.html` — the page, 1280×720 canvas
- `game/src/main.js` — boot, fixed-step loop, title / play / pause / end screens
- `game/src/world.js` — simulation: turkey, farmer AI, knives, ovens, pickups, stages
- `game/src/render.js` — all drawing: turkey, farmer, oven, knife, 6 stage backdrops, HUD, panels
- `game/src/config.js` — every tuning number, stage and colour in one place
- `game/src/variants.js` — the 3 finished variants and the pairwise comparison
- `game/src/input.js` — keyboard + mouse, one-shot presses never lost or doubled
- `game/src/audio.js` — procedural Web Audio: gobble, spotted, pickup, hit, level, win
- `game/src/random.js` — seeded RNG (mulberry32) for repeatable stages
- `game/src/shots.js` — deterministic screenshot staging (`?shot=start|play|chase|end&seed=1`)
- `main.ts` — hand-in program: copies `game/` + `screenshots/`, writes `dossier.json`
- `serve.ts` — local static server for play-testing
- `shots.json` — the 4 screenshot scenes
- `screenshots/` — real renders of this game's own code (see below)

## Screenshots

Real renders of the game's own code in a browser (seed 1): `1-start.jpg` title screen with the full diorama, `2-play.jpg` a run in play with HUD, `3-chase.jpg` the kitchen chase at high alert, `4-end.jpg` the escaped end screen with restart.

## License

MIT — see [LICENSE](LICENSE).
