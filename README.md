# Dispatch 112 • Monsoon Rescue

On premium-3d-gameplay, open the local game on a desktop with WebGL 2 enabled. Choose Start mission to play The Yellow Sheet. The radio uses existing call 03. Press V to verify and R to respond. Use WASD, Space to brake, F to exit and E to interact. Drag to look around and use the wheel to adjust camera distance. The [mission guide](MONSOON.md) includes a rehearsal route and machine checks.

Choose 2D missions & classic dispatcher for the previous two games. For a direct fallback on a device with WebGL issues, use the 2D button. The 3D runtime is lazy-loaded. Keep the verified fallback branches intact.

## Bengaluru Emergency • 2D

Drive a rescue van, investigate a bus hoax and reach stranded callers. Choose Classic Dispatcher Mode to play the preserved Hoax Hour strategy game. A fictional Bengaluru flood exercise for Game for Good 2026, Track 3. Compare caller evidence against a real speech anti-spoofing model. The initial pack is entirely synthetic. See [recordings](RECORDINGS.md) to import seven consented human takes and [evaluation](EVALUATION.md) for measured limitations.

## Play on Windows

Use Intel Windows, PowerShell 7, Python 3.14 with the py launcher, Node 24 with npm and installed English Windows speech voices. Run from the repository in PowerShell. Setup needs internet for packages. Setup creates narration on first use. Keep private takes outside public/.

```powershell
.\setup.ps1
.\start.ps1
```

Open http://127.0.0.1:5112 and select Start mission. Stop the server with Ctrl+C. After setup the game runs locally without remote inference. For development leave the backend running and use npm.cmd run dev in a second terminal. Rebuild after changing audio so the API and Vite use identical files.

## Field missions

Play Bengaluru Emergency opens a mission selector and controls. Use W to accelerate east from the station. Release W and hold Space to stop, then steer with A/D. The turquoise route leads to the gold scene marker. Stop and press E there. See [field instructions](FIELD.md). Use the gameplay-redesign branch for this version. The original competition-final branch at 5d3d94c stays available for the classic-only build.

## Competition controls

In Intel Lab, Auto uses CPU while Intel GPU verification runs, then prefers the verified GPU. Select CPU or GPU explicitly for the current browser session. Inspect the device and timing on the call itself. Set $env:GAME_DEVICE='CPU' before startup to disable GPU initialization. See [inference audit](AUDIT.md) for evidence and limitations. Open record.html directly in Edge for the private, local recording workflow.

## Verify

```powershell
npm.cmd test
npm.cmd run build
.\.venv\Scripts\python.exe -m unittest discover
.\.venv\Scripts\python.exe -m pip install playwright==1.66.0
.\.venv\Scripts\python.exe smoke.py
```

The last test uses installed Microsoft Edge and starts its own temporary server. See [demo](DEMO_SCRIPT.md), [game rules](GAMEPLAY.md), [architecture](ARCHITECTURE.md), [model](MODEL_CARD.md), [measurements](INTEL_BENCHMARK.md), [deployment](DEPLOYMENT.md) and [submission](SUBMISSION_CHECKLIST.md).
