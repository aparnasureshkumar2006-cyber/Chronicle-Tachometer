# G0761: Chronicle Tachometer

A single-screen 2D HTML5 Canvas & JavaScript vehicle game set inside illuminated manuscript pages. Govern drive shaft speeds across a **Parchment-Seal Tachometer** to keep coupled flywheels below redline limits while coupled gears transfer momentum to neighboring **Puzzle Rings**, dodging and purging **Fading Marginalia Ink**.

## Features

- **Core Mechanic (Parchment-Seal Tachometer)**: Align the rotating parchment-seal aperture (`Q`/`E` or mouse drag on the tachometer dial) with the drifting governing window while regulating drive throttle (`A`/`D` or slider) and venting heat (`Space`/`Shift`).
- **Two Distinct Playable Levels**:
  - **Folio I — The Scriptorium Seal (Tutorial Room)**: Single manuscript track, 1 coupled flywheel, 1 neighboring puzzle ring, and a controlled tutorial window before fading marginalia ink begins cycling.
  - **Folio II — The Bifurcated Gloss (Dual-Target Challenge)**: Split upper & lower manuscript lanes (`W`/`S` or click lane), 2 coupled flywheels sharing momentum through a central transfer gear into 2 neighboring puzzle rings under tighter timing.
- **Diegetic Manuscript HUD & Procedural Audio**: Custom 1280×720 vellum canvas renderer, analog brass tachometer needle, sprite collision feedback, particle bursts, Web Audio API clockwork SFX, and instant restart (`R`).

## Controls

| Action | Keyboard | Mouse |
| --- | --- | --- |
| Align Parchment Seal | `Q` / `E` | Drag on Tachometer Dial / Wheel |
| Drive Throttle | `A` / `D` or `Left` / `Right` | Click / Drag Throttle Bar |
| Steer / Switch Split Lane | `W` / `S` or `Up` / `Down` | Click Upper/Lower Lane or Lane Button |
| Wax-Seal Vent | `Space` / `Shift` | Click `VENT SEAL` Button |
| Instant Restart | `R` | Click `Restart (R)` Button |
| Toggle Audio | `M` | Click `Audio` Button |

## Running Locally & Tests

```bash
# Run automated physics, collision, and level-state tests
npm test

# Serve locally with any static HTTP server, e.g.:
npx serve .
```
