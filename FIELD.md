# Bengaluru Emergency • Field guide

Open the local game and choose Play Bengaluru Emergency. Pick First Response for a straight practice run or False Alarm for a two-stop response. This compact city is fictional. Classic Dispatcher Mode opens the original game. Field mode in its menu brings you back.

## Radio

Press Play to hear the actual clip. The experimental detector can misclassify human voices. Open Technical details to inspect the device, latency and uncalibrated margin. V asks for independent evidence at a cost of eight simulated seconds per call. R accepts or reopens the radio. Accepting does not rescue anyone.

## Driving

- W accelerates in the direction of the headlights. S brakes then reverses. Space stops faster.
- A and D rotate the van. For tight corners stop first, turn in place, then accelerate. Steering aligns near a cardinal direction.
- Follow the animated route to the gold circle. M enlarges the map. Red dots mark closures and blue dots mark water. A blocked road requires a detour.
- H sounds the horn and gives a brief traffic warning. Avoid cars and curbs. Each collision costs 40 points. Water and potholes slow the van.
- F exits a stopped van. Walk with WASD within the local scene. Return close to the van and press F to enter. Leaving the vehicle is optional.
- Stop in the circle and press E to act. Escape opens pause and restart controls. Radio, map and investigation screens stop the driving clock. Driving time and explicit decision costs both count.
- Touch devices have on-screen driving controls. Keyboard is recommended for the competition demonstration.

## Outcomes

First Response gives 95 simulated seconds to reach the Indiranagar bus. False Alarm gives 135 seconds across the depot investigation and the balcony rescue. At the depot, clearing the false report earns 160 points or 260 with verification. Sending a kit costs 180 points, one kit and 25 seconds. Running out of time fails the mission. Each rescue uses a kit and awards 200 points per person, plus 60 for a verified rescue and twice the rounded-up seconds remaining.

## Local verification

Run from PowerShell after setup and start the local server in a separate terminal. Install the README Playwright dependency first.

```powershell
npm.cmd test
npm.cmd run build
.\.venv\Scripts\python.exe -m unittest discover
$env:DISPATCH_TEST_URL='http://127.0.0.1:5112'
.\.venv\Scripts\python.exe field_smoke.py
.\.venv\Scripts\python.exe smoke.py
```

The field test uses keyboard input and checks the actual audio player and analysis panel. The classic test covers all three dispatcher shifts. The private mixed pack is only on the local machine. The Docker build produces its own narration.
