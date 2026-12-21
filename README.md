# Between Floors — an elevator escape room

[![make.fun bounty](https://img.shields.io/badge/make.fun-best--escape--room--game-c9973f)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![license MIT](https://img.shields.io/badge/license-MIT-blue)](./LICENSE)
[![plays offline](https://img.shields.io/badge/plays-offline%20in%20Chrome-green)](./game/index.html)

The lift stopped between floors, and the doors only open onto brick.
One brass-and-walnut cabin in a single frame, three chained locks:

1. **The route** — the framed service log remembers her last run.
   Press the floor buttons in that order and the service panel springs open.
2. **The stamp** — take the glass fuse and the brass crank, seat the fuse,
   and read the number stamped on the crank's grip into the keypad.
3. **The hatch** — fit the crank to the ceiling wheel and turn, three full
   turns, then climb out into the daylight.

A clue hides in plain sight in the mirror (backwards, the way mirrors lie),
the inventory answers back when you examine what you carry, and a hint only
arrives once the room has truly stalled.

## Play

Open `game/index.html` in a desktop browser — no build step, no network.
Mouse to explore and use; keys `0-9`/`Enter` for the keypad, `SPACE` to turn
the wheel, `H` hint, `R` restart, `M` mute.

## Layout

- `game/` — the playable game as static files (`src/` split by job:
  config, state, puzzles in state, render, input, audio)
- `screenshots/` — real renders of the game (cover first)
- `main.ts` — hand-in program: copies `game/` + `screenshots/` out and
  writes `dossier.json` via `vendor/makefun-game.ts`
- Entry for the make.fun bounty:
  https://make.fun/bounty/best-escape-room-game-20261221-1600
