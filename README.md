# Alley Fetch

![Concept art: A scruffy dog sneaks through a moonlit alley with a key, a bone and a tennis ball in reach.](docs/concept-art.svg)

A dog, an alley, a key and a tennis ball: point-and-click escape, hide-and-seek and fetch.

> Inspired by an older game. It is not affiliated with or endorsed by that game's creators or rights holders.

**Play it:** https://alley-fetch.vercel.app

![alley-fetch Architecture](docs/architecture.svg)

<details>
<summary>Technical Architecture &amp; Audit Flowchart (Mermaid)</summary>

```mermaid
flowchart TB
    subgraph Entry["1. Entry & Interface (JavaScript/HTML)"]
        UI["render.js, fx.js"]
    end
    subgraph Core["2. Audited Code Modules"]
        Logic["bush, tree, bushTop, path"]
    end
    subgraph Data["3. State, Assets & Integrations"]
        Store["Local Runtime"]
        Audit["[AUDIT] No CI/CD workflow (.github/workflows)"]
    end
    UI -->|"Invokes / Events"| Logic
    Logic -->|"Reads / Writes"| Store
    Logic -.->|"Audit Finding"| Audit
```

</details>

## Features

- **Faithful point-and-click interface** — click anywhere to walk and
  interact; objects reveal themselves on approach.
- **Drag'n'Drop items** — collect the tennis ball, bone, and gate key;
  select an inventory item and click a target, or drag it directly
  onto the world (both gestures supported, per the README).
- **ALLEY escape chain** — lift the doormat to reveal the key, lure
  the cat away with the ball, then slip through the gate while the
  cat is distracted.
- **HIDE-and-seek AI** — the mailman patrols, chases on sight, and
  searches your last known position; accumulate 20 hidden seconds to
  win.
- **ARCADE fetch** — click to throw the ball, catch it before it
  lands for +100 and +2 seconds, all inside a 60-second clock.

## How to Play / Controls

- **Left click** — walk to a point, or interact with whatever is
  there (pickups, the doormat, the gate, hiding spots, the fetch
  thrower)
- **Click an inventory icon** — select an item, then click a target
  to use it (e.g. ball → cat)
- **Right click** — context menu: save, load, settings, exit
- **Bottom tabs** — switch between ALLEY, HIDE, and ARCADE modes

## Getting Started

No build step or dependencies. Open `game/index.html` in a modern
browser and click to start. The simulation core is DOM-free — run
`node game/tests/smoke.js` to exercise all three modes headlessly.

## Game Content

**ALLEY** is a small escape puzzle set in a fenced alley: collect the
tennis ball and bone, lift the doormat to expose the gate key, click
the cat with the ball selected to send it chasing, then reach the
gate during the distraction window. **HIDE** drops you in a park with
three concealment spots — hydrangea bush, bench, doghouse — while the
mailman's patrol/chase/search AI hunts you; only accumulated hidden
time counts. **ARCADE** is pure fetch: physics-driven ball throws,
wall bounces, catches, and a tightening clock.

## Project Structure

```
game/
  index.html        — canvas shell
  js/data.js        — scenes, items, mode definitions
  js/sim.js         — point-and-click sim: movement, interactions,
                      inventory, cat/mailman AI, fetch physics
  js/render.js      — top-down renderer, HUD, inventory bar
  js/game.js        — mouse input, context menu, mode tabs
  tests/smoke.js    — 14-check headless test suite
wiki/               — design documentation pages
docs/               — build plan, known issues, playtest notes
```

## Roadmap / Known Issues

Future work could add more alley puzzles, additional hiding spots, fetch power-ups, and a simple replay recorder.

## Credits

- Code, art and text in this repository: the project author, with AI assistance.

## License

MIT, see [LICENSE](LICENSE). It covers this project's own code, art and text.
