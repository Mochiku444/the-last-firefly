# THE LAST FIREFLY

A polished top-down exploration adventure in a single HTML file. The world has lost its light: the ancient Heart Tree has fallen silent and its fragments lie dormant across five regions. As **Lumi**, the last firefly, explore the night forest, gather luminous energy, solve environmental puzzles, restore the ancient shrines, and bring the forest back to life.

> Training / skill-validation project built with the makefun-competitive-agent + makefun-game-development (v2.1.1) workflow. Not a bounty entry.

## Play

Open `index.html` in any modern browser (or play the published GitHub Pages build). No build step, no dependencies.

## The World

One connected 4200×3000 map around the central **Heart Tree Grove** hub:

| Region | Character | Puzzle | Reward |
|---|---|---|---|
| Whispering Meadow | Tutorial meadows, sage & mint | Light 3 lanterns | **Glow Burst** |
| Moonroot Forest | Dark woods, hidden braziers | Light 4 braziers in the rune order | **Dash** |
| Glasswater Lake | Currents & moonlit islets | Gather 3 Moonpearls | **Light Pulse** |
| Forgotten Ruins | Stone chambers & mechanisms | Pulse 4 pillars in the tablet's order | **Wings of Wind** |
| The Hollow Heart | Gated heartwood chamber | Pulse 3 Heart Braziers | The ending |

Every region also hides a cache that needs a *later* ability, so restored regions are worth revisiting.

## Systems

- **~120 Light Motes** (magnet-lite pickup) — currency for upgrades and region completion.
- **10 Lore Fragments** — poetic story stones, readable in the Journal.
- **Upgrades at the Heart Tree**: Vitality I/II (+25 max HP each), Radiance (bigger, longer Glow Burst), Swiftness (+12% speed), Quickdash (−35% dash cooldown).
- **Hazards**: Shadow Wisps (repelled by Glow Burst), thorn brambles, lake currents (cross with Dash).
- **Checkpoints**: restored shrines and the grove. Death respawns there with full HP and all progress kept.
- **Autosave** to `localStorage` (`lastfirefly_save_v1`); Continue appears on the title screen.

## Controls

- **Desktop**: WASD / arrows to fly, **E** interact, **Q** Glow Burst, **F** Light Pulse, **Shift** or **Space** Dash, **Esc/P** pause, **J** journal.
- **Mobile**: Dynamic Floating Joystick — touch anywhere on the left half of the screen and the stick appears under your finger; drag to fly, release to hide it. Action buttons (Interact / Dash / Glow / Pulse) live on the right half and never steal the movement pointer.

## Tech

Single-file HTML5 Canvas. Synthesized Web Audio only (per-region pad ambience, positional SFX with StereoPannerNode). Low/Medium/High quality presets in the menu Settings. Debug hooks under `window.LF` for scripted QA.
