# Twin Harbor — Spot the Difference

[![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/a19903108205-hub/twin-harbor-spot-the-difference/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/a19903108205-hub/twin-harbor-spot-the-difference/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)

An original spot-the-difference game built for the
[make.fun](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
"best spot the difference game" bounty.

Two harbor cafe pictures sit side by side. They look the same — they are
not. Click every difference in either picture before the clock runs out.

## Play

Open `game/index.html` in a desktop browser, or serve it:

```sh
node serve.ts   # http://localhost:8080
```

No network, no build step, no dependencies: plain static files under
`game/`, drawn on canvas, with WebAudio beeps.

## The hunt

- **Six waves** — Morning Harbor, Noon Terrace, Golden Afternoon, Dusk
  Promenade, Night Market, Lantern Finale — with 5 to 10 differences
  each, drawn from a rotating pool of fourteen (a pink sun, a missing
  cat, a clock that jumped an hour, an awning that changed color…).
- **Score, lives, wave, time, found and remaining** stay big in the HUD;
  found differences get numbered green markers on both pictures, and
  the remaining counter sits between the panels.
- Wrong clicks cost a life and five seconds; streaks pay bonus points;
  hints ring one hiding difference for −150; clearing a wave pays a
  time-and-lives bonus; the run ends on a settlement screen with score,
  wave reached, finds, accuracy and best score.
- Mouse or keyboard: arrow keys move the ring, Enter checks it,
  H = hint, P = pause, R = restart.

## Layout

- `main.ts` — hand-in program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json`.
- `game/` — the playable static game (`index.html`, `style.css`,
  `src/levels.js`, `src/scene.js`, `src/main.js`, `src/shots.js`).
- `screenshots/` — four real renders of the game.
- `vendor/makefun-game.ts` — the make.fun dossier library from the kit.

## License

MIT — see `LICENSE`.
