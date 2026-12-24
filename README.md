# NEXUS: Living Universe

A browser-based sci-fi living-universe game. The long-term goal is one connected simulation spanning Earth, the Moon, Mars, stations, settlements, ships, NPC life, and an evolving economy.

> **Project status:** Early prototype. This repository is being built in small, testable milestones. Features are not considered complete until they are implemented and verified in a browser.

## Core direction

- **Browser-first:** Runs in a modern browser without a native install.
- **Touch-first capable:** Virtual movement joystick, touch action buttons, and adjustable mobile-friendly layout are core requirements from the beginning.
- **Keyboard and mouse:** Desktop controls are supported alongside touch controls.
- **Switchable camera:** First-person and third-person perspectives.
- **One connected universe:** Earth, Moon, Mars, stations, cities, and settlements belong to the same universe. Streaming/loading boundaries may be used for performance, but should not feel like unrelated game instances.
- **Singleplayer and multiplayer:** Singleplayer is the first implementation target. Multiplayer is a later milestone and requires a server-side authority layer.
- **Performance-aware:** Must be usable on lower-powered devices, including school iPads. Start with compact geometry, limited draw calls, distance-based detail, and scalable graphics settings.

## Confirmed worlds

1. **Earth** — one large futuristic megacity for the initial scope.
2. **Moon** — a connected destination with lunar settlements and infrastructure.
3. **Mars** — a connected destination with its own settlements and infrastructure.

The initial prototype does not attempt to generate all three worlds at once. It establishes the browser client, controls, camera, and a small playable city slice first.

## Controls

### Touch
- On-screen virtual joystick: move.
- Jump button: jump.
- Interact button: context interaction.
- Camera button: switch first-person / third-person.
- Touch controls are part of the baseline interface, not a later optional feature.

### Keyboard
- `WASD` / arrow keys: move.
- `Space`: jump.
- `E`: interact.
- `C`: switch camera.
- Mouse drag: rotate the camera in third-person.

## Development milestones

### Milestone 0 — Browser foundation (current)
- Responsive browser page and rendering setup.
- A small 3D city test scene.
- Basic player movement and collision boundaries.
- First-person / third-person camera toggle.
- Touch joystick and touch action buttons.
- Keyboard controls and simple interaction feedback.

### Milestone 1 — Playable city slice
- Better city layout and navigation landmarks.
- Buildings with simple interiors or accessible interaction points.
- Save/load of basic local player state.
- Performance settings and device testing.

### Milestone 2 — Living simulation
- NPC schedules and jobs.
- Background simulation for off-screen activity.
- Shops, services, and an initial economy.

### Milestone 3 — Ships and space travel
- Walkable ship interiors and functional boarding.
- Spaceport and travel flow between destinations.
- Connected Earth, Moon, Mars, and orbital locations.

### Milestone 4 — Universe systems
- Cargo routes, missions, events, companies, and progression.
- More settlements, vehicles, and simulation depth.

### Milestone 5 — Multiplayer foundation
- Server-authoritative sessions, synchronization, persistence, and moderation/safety systems.
- Multiplayer is not claimed to work until a backend is implemented and tested.

## Technical direction

- HTML, CSS, and JavaScript.
- Three.js for browser 3D rendering (loaded as an ES module).
- Static hosting can serve the client; it does **not** by itself provide multiplayer servers.
- Keep systems modular so world streaming, NPC simulation, and networking can be introduced without rewriting the controls.

## Repository layout

```
index.html
src/
  main.js
  style.css
```

## Running locally

Because the client uses JavaScript modules, serve the repository through a local HTTP server rather than opening `index.html` as a `file://` URL.

For example, with Python installed:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Quality rules

- Do not call a feature complete until it has been tested.
- Keep touch controls usable and visible on small screens.
- Avoid expensive real-time effects on low graphics settings.
- Prefer small playable milestones over promises of a huge unfinished universe.
- Document known limitations honestly.
