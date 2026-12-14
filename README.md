# Dispatch 112 • Hoax Hour

A fictional, turn-based Bengaluru flood exercise for Game for Good 2026, Track 3. Compare caller evidence against a real speech anti-spoofing model. All demo audio is machine narration. Human roles exist in the story only.

## Play on Windows

Use Intel Windows, PowerShell 7, Python 3.14 with the py launcher, Node 24 with npm and installed English Windows speech voices. Run from the repository in PowerShell. Setup needs internet for packages. It regenerates the numbered demo WAV files, so keep custom recordings separately.

```powershell
.\setup.ps1
.\start.ps1
```

Open http://127.0.0.1:5112 and choose How to play. Stop the server with Ctrl+C. After setup the game runs locally without remote inference. For development leave the backend running and use npm.cmd run dev in a second terminal. Rebuild after changing audio so the API and Vite use identical files.

## Verify

```powershell
npm.cmd test
npm.cmd run build
.\.venv\Scripts\python.exe -m unittest test_api
.\.venv\Scripts\python.exe -m pip install playwright==1.66.0
.\.venv\Scripts\python.exe smoke.py
```

The last test uses installed Microsoft Edge and starts its own temporary server. See [demo](DEMO_SCRIPT.md), [game rules](GAMEPLAY.md), [architecture](ARCHITECTURE.md), [model](MODEL_CARD.md), [measurements](INTEL_BENCHMARK.md), [deployment](DEPLOYMENT.md) and [submission](SUBMISSION_CHECKLIST.md).
