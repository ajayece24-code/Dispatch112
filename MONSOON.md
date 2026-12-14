# The Yellow Sheet • Field rehearsal

A fictional 3D mission staged on one Koramangala shopping street. The vehicle uses keyboard steering with automatic straightening, straightforward street collision bounds and a chase camera. On foot, WASD follows the street axes even while looking around. Use a desktop browser with hardware acceleration. The two older games remain in the fallback menu.

## Playthrough

1. Listen to the original third call. Inspect the detector details. A flag for synthesis does not settle whether the caller needs help. V requests independent evidence and spends ten seconds. R accepts the incident after playback or transcript selection.
2. Use W to move forward and S to brake or reverse. Tap D to leave the left lane early. Pass to the right of the first barricade, then use A to return to the left lane before the second. Avoid traffic. Standing water slows the van. Space brakes hard. Each collision costs five seconds and one of five integrity points.
3. Brake in the gold bay near the clinic. F leaves the van. Walk to the fruit seller and press E. Decide whether to trust the evacuation list. Closing the incident prematurely ends the mission.
4. Walk back to the van and press E. Take the ladder or trade 30 seconds and 90 points for assistance. Walk around the stall on its road side. Approach the yellow sheet on the left. Hold E for two seconds to deploy the ladder or tap E to signal a support crew.
5. Wait for the sisters to descend. Escort them to the clinic across the street. E completes the handover. The mission fails on timeout or loss of all vehicle integrity.

The 145-second clock counts active response time and decision costs. Radio and decision panels pause movement. Success awards 700 points plus three per remaining second. Verification adds 50 points. Each impact subtracts 60 more points. Results are simulated.

## Verification on Windows

Use the existing setup and startup scripts. Keep the server running. Install the Playwright test dependency listed in README.md. From a second PowerShell window run the following.

```powershell
npm.cmd test
npm.cmd run build
.\.venv\Scripts\python.exe -m unittest discover
$env:DISPATCH_TEST_URL = 'http://127.0.0.1:5112'
.\.venv\Scripts\python.exe premium_smoke.py
.\.venv\Scripts\python.exe field_smoke.py
.\.venv\Scripts\python.exe smoke.py
```

The 3D browser test drives with keyboard events, reads telemetry for positioning and checks audio, inference, rescue and restart. Its screenshots stay ignored. No recordings are distributed. A fresh Docker build uses generated narration. Use the local Intel Windows installation for the mixed-audio demonstration.

The 3D work uses original procedural geometry, Canvas textures and Web Audio effects. Three.js and React Three Fiber render the scene. Older gameplay and the detector are unchanged on their prior branches.
