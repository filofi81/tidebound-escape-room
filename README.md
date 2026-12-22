# tidebound-escape-room

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/filofi81/tidebound-escape-room/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/filofi81/tidebound-escape-room/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**Tidebound — The Keeper's Room**: a one-room escape game. A storm has killed the lighthouse lamp and locked you, the keeper, inside your own cabin. The door holds three locks — a brass padlock, an iron chain, and a crank bolt missing its crank — and everything you need is in this one frame: a stopped clock, a logbook, a keypad drawer, a fuse box, a painting with phosphor numbers under it, a three-dial wall safe, and an inventory of what you find. All art is drawn in canvas code and all sound (rain, thunder, locks, a cat) is synthesized with WebAudio; there are no image or audio files and the game makes no network requests.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or serve the `game/` folder with any static HTTP server and open `game/index.html` in a desktop browser. Play with mouse and keyboard (digits for the keypad, `H` for a hint, `M` to mute, `Esc` to close a panel).

To hand the entry in the way the grader does:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

That copies `game/` and `screenshots/` into `out/` and writes `out/dossier.json` with the vendored make.fun library in `vendor/makefun-game.ts` (unchanged from the competition kit). The four screenshots also ship as base64 text under `screenshots-b64/`; if `screenshots/` is absent, `main.ts` decodes them back into the identical JPEG captures, so the dossier is the same either way.

## How it plays

1. Read the keeper's log; notice the clock stopped at 9:47, the hour the light went out.
2. Open the desk drawer's keypad with that hour in 24-hour time — brass key and fuse inside.
3. Seat the fuse in the fuse box and light the lamp; phosphor numbers glow under the painting.
4. Swing the painting aside and turn the safe's three dials — iron key and crank inside.
5. Padlock, chain, then three turns of the crank. Dawn, gulls, and a lit lamp.

Stuck? The hint button always knows the next step. Miso the cat sleeps through all of it.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>
