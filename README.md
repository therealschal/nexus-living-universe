# NEXUS: Living Universe

A browser-based sci-fi living-universe game. The long-term goal is a connected simulation spanning Earth, the Moon, Mars, stations, settlements, ships, NPC life, and an evolving economy.

> **Current status:** Early playable prototype under active development. This is not a finished game. Features are only marked complete after browser testing.

## Play in a browser

The repository is configured for GitHub Pages deployment through GitHub Actions. After enabling Pages with **GitHub Actions** as the build source in the repository settings, every push to `main` triggers a deployment.

Expected site address: https://therealschal.github.io/nexus-living-universe/

The game loads Three.js from jsDelivr, so the browser needs an internet connection.

## Current prototype

- Small 3D futuristic city test zone.
- Walkable player character with simple building collision.
- First-person and third-person camera toggle.
- Virtual touch joystick.
- Touch jump and interaction buttons.
- Touch-drag camera look, plus keyboard and mouse controls.
- A simple city beacon objective.
- Toggleable live city map showing the main avenues, nearby city blocks, the beacon, both service buildings, and the player's heading and position.
- Automatic local progress saving and restore on the same browser/device (player position and camera mode).
- Walk-in City Services building with a reception lobby and a connected Transit Office annex, both with interior consoles and wall collision.
- Lightweight geometry and no real-time shadows to help lower-powered devices.

## Controls

### Touch
- Virtual joystick: move.
- Drag on the open game area: look around (swipe right to look right; swipe left to look left).
- Jump: jump.
- Interact: use either City Services console or activate the blue city beacon when nearby.
- Map button: open or close the live city map.
- Camera button: switch first-person / third-person.

### Keyboard and mouse
- `WASD` / arrow keys: move.
- `Shift`: sprint.
- `Space`: jump.
- `E`: use a nearby City Services / Transit Office console or interact with the beacon.
- `C`: switch camera.
- `M`: open or close the city map.
- Drag with the mouse on the game view: look around.

### Game controller
**Xbox is the primary controller target.** Connect an Xbox controller before or during play:
- Left stick: move.
- Right stick: look around (push right to look right; push left to look left).
- A: jump.
- X: interact with a City Services / Transit Office console or the blue beacon.
- Y: switch first-person / third-person camera.
- LB: sprint.

PlayStation controllers use the same button positions as a compatibility mapping (Cross, Square, Triangle, L1). They are secondary test devices, not a separate control layout. The controller is detected automatically while the game is running. Button prompts may vary on third-party controllers.

## Confirmed direction

- Browser-first, with mobile touch controls as a core requirement.
- Singleplayer first; multiplayer later with a real server-side backend.
- Switchable first-person and third-person camera.
- Hybrid connected world structure with streaming/loading boundaries where needed for performance.
- Earth, Moon, and Mars as the initial universe destinations.
- One large futuristic megacity on Earth as the first major environment.
- Performance-aware design for lower-powered iPads and other devices.

## Roadmap

1. **Playable foundation:** movement, camera, touch controls, collision, first city objective.
2. **City slice:** recognizable districts, buildings, interiors, save/load, graphics settings.
3. **Living world:** NPC schedules, jobs, shops, and a basic economy.
4. **Ships and space travel:** walkable ship interiors, boarding, stations, and planet travel.
5. **Universe simulation:** cargo routes, events, companies, missions, and progression.
6. **Multiplayer:** server-authoritative sessions, synchronization, and persistence.

## Technical direction

- HTML, CSS, and JavaScript.
- Three.js browser 3D rendering.
- GitHub Pages for static client hosting.
- A separate backend will be required for real multiplayer; GitHub Pages alone cannot host authoritative multiplayer sessions.

## Run locally

Serve the repository over HTTP because the game uses JavaScript modules:

```bash
python -m http.server 8000
```

Open http://localhost:8000.

## Quality rules

- Do not claim features are complete until tested.
- Keep touch controls usable on small screens.
- Avoid expensive effects on low graphics settings.
- Build small playable milestones rather than promising a huge unfinished universe.
- Document known limitations honestly.
