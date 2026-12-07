# The Lighthouse Keeper's Last Lamp

[![make.fun competition](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/GitGPT-jpg/point-click-game-1206b/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/GitGPT-jpg/point-click-game-1206b/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A complete, original point-and-click tale for the
[make.fun best point and click game bounty](https://make.fun/c/best-point-and-click-game-20261206-2000).
It plays offline in a desktop browser from the static files under `game/` —
no build step, no network requests, no external assets.

## The night watch

A storm has put out the great lamp, and the fishing fleet comes home
through the rocks at midnight. Mara, the keeper's daughter, is the only
one awake who can climb. Old Bram, keeper for forty years, watches from
his stool and remembers everything she does.

The room is a painted stone cottage: a storm window over black water, a
logbook that knows the drill, a shelf with the Oil Can, a hook with the
Brass Key, the great lamp, and the rusted gallery door.

**Solution, as the logbook tells it:** oil before flame, heat before key.
Read the logbook (or ask Bram), take the Brass Key and the Oil Can, fill
the lamp, light it with a mantel match, then turn the key in the warmed
lock and signal the fleet home.

## How to play

- Click a hotspot: Mara walks there and uses it. The hover label names
  what will answer back.
- Right-click, or toggle **Look** (Q), to examine instead of touch.
- Click an inventory item to hold it, then click where to use it
  (Oil Can on the lamp, Brass Key on the door).
- Keyboard: A/D or arrow keys walk, E uses the nearest hotspot, 1/2
  choose an item, M toggles sound.
- Talk to Bram more than once — his advice follows what you have done.

## Run it

```sh
node serve.ts          # then open http://localhost:8080
```

Hand the entry in (copies `game/` and `screenshots/` out and writes the
dossier the judge reads):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `main.ts` — the Node 22 hand-in program; writes only to the output dir.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `game/index.html` + `game/styles.css` — the page chrome.
- `game/src/story.js` — hotspots, items, dialogue and puzzle logic.
- `game/src/scene.js` — the painted cottage, drawn with canvas shapes.
- `game/src/inventory.js` — the inventory strip.
- `game/src/audio.js` — synthesised sound cues (Web Audio, no files).
- `game/src/main.js` — pointer, keyboard and button wiring.
- `screenshots/` — real browser renders of the game (`?shot=` states).
- `shots.json` — the screenshot states used to take them.
- `serve.ts` — a tiny local static server for `game/`.

## License

MIT — see `LICENSE`.
