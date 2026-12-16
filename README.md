# DISPATCH 112

## Monsoon Rescue 3D

**Navigate the chaos. Verify the truth. Save lives.**

An AI-assisted emergency response game and misinformation awareness prototype combining interactive 3D rescue gameplay, multi-source incident verification, and on-device speech anti-spoofing inference powered by **Intel OpenVINO**—built for **Game for Good 2026 (Track 3 — Humanity XP: Open Innovation)**.

[![Game for Good 2026](https://img.shields.io/badge/Game%20for%20Good-2026-0b66c3?style=flat-square)](SUBMISSION_CHECKLIST.md)
[![Track 3: Humanity XP](https://img.shields.io/badge/Track%203-Humanity%20XP%3A%20Open%20Innovation-ffb539?style=flat-square)](#why-humanity-xp)
[![Intel OpenVINO](https://img.shields.io/badge/Intel%20OpenVINO-2026.5.1-0071c5?style=flat-square&logo=intel&logoColor=white)](#intel-technology-integration)
[![Python 3.14](https://img.shields.io/badge/Python-3.14-3776ab?style=flat-square&logo=python&logoColor=white)](#technology-stack)
[![React 19.3](https://img.shields.io/badge/React-19.3.1-20232a?style=flat-square&logo=react&logoColor=61dafb)](#technology-stack)
[![Three.js r180](https://img.shields.io/badge/Three.js-0.180.0-000000?style=flat-square&logo=three.js&logoColor=white)](#technology-stack)
[![Windows x64](https://img.shields.io/badge/Platform-Windows%20x64-0078d6?style=flat-square)](#quick-start)

[Play Online](https://dispatch112-monsoon-rescue.onrender.com) · [Gameplay](#gameplay-and-key-features) · [Intel Integration](#intel-technology-integration) · [Benchmark Results](#measured-performance) · [Installation](#quick-start) · [Architecture](#system-architecture)

<p align="center">
  <img src="docs/screenshots/hero-menu.jpg" alt="Dispatch 112 Monsoon Rescue 3D main menu on a rain-soaked Koramangala street" width="880" />
</p>

> **Educational Prototype Notice:** *Dispatch 112* is an educational game and AI engineering prototype designed for disaster preparedness and misinformation awareness. It is not a certified emergency dispatch tool.

---

## Project at a Glance

| Capability | Verified Specification |
|---|---|
| **Playable Game Modes** | **3 complete modes:** Monsoon Rescue 3D, 2D Field Response, and Classic Dispatcher |
| **Automated Unit Tests** | **19 passing tests** (`10` JavaScript engine/physics tests + `9` Python API/audio tests) |
| **Inference Speedup** | **1.84× faster median latency** (Intel OpenVINO GPU `55.82 ms` vs. ONNX Runtime CPU `102.80 ms`) |
| **Latency Reduction** | **45.7% lower median inference latency** (`55.820 ms` vs. `102.799 ms`, warm Call 01 comparison) |
| **AI Execution** | **On-device AASIST inference** via OpenVINO (`FP32`) with zero remote speech APIs |
| **Offline Windows Support** | Self-contained Windows x64 execution with local OpenVINO GPU verification & CPU fallback |

---

## The Problem

During severe urban flooding, emergency dispatchers and first responders face compounding information crises:

- **High-stakes disaster conditions:** Flooded streets, traffic bottlenecks, and damaged infrastructure narrow safe response windows.
- **False reports and misinformation:** Hoax calls, rumors, and outdated clearance logs can divert scarce rescue vehicles away from trapped residents.
- **Synthetic and manipulated speech:** Modern voice synthesis can generate convincing emergency pleas, while assistive speech tools or noisy phone lines can trigger false alarms in automated detectors.
- **Limited rescue capacity:** With finite rescue units and ticking clocks, every unnecessary trip delays help elsewhere.
- **Overdependence on automation:** Blindly trusting either an automated classifier or a single unverified record can lead to fatal mistakes.

**Central question:** *What happens when an emergency responder receives conflicting information from AI speech analysis, official clearance records, and eyewitnesses on the street?*

---

## Why Humanity XP?

*Dispatch 112* aligns with **Track 3 — Humanity XP: Open Innovation** by centering human judgment and responsible AI literacy inside an interactive monsoon scenario:

- **Monsoon flooding is the setting; responsible decision-making is the core challenge.** The game models how misinformation and over-trust in automation affect disaster response.
- **Interactive consequences teach verification.** Closing a call early or deploying a rescue kit to an empty depot carries real time, resource, and score penalties—making verification (`V`) and street-level investigation meaningful gameplay choices.
- **Human-in-the-loop design.** The OpenVINO-powered AASIST model provides an advisory spoof margin, never an automated dispatch or dismissal decision. Players must cross-check audio, dispatch logs, and eyewitness testimony.
- **Educational prototype framing.** *Dispatch 112* is built as an awareness and technical demonstration prototype; no formal classroom or user study has been conducted to claim measured educational outcomes.

---

## Gameplay and Key Features

### Monsoon Rescue 3D (*The Yellow Sheet*)

Built with Three.js (`0.180.0`) and React Three Fiber (`9.4.0`), staged on a procedural Bengaluru shopping corridor (`Rescue.jsx`, `Chase.jsx`, `District.jsx`, `Actors.jsx`, `rescue.mjs`):

- **Third-person emergency vehicle driving:** Responsive arcade steering with `W`/`S` throttle/reverse, `A`/`D` steering, `Space` braking, and `F` to exit the Rescue 112 van inside the parking bay.
- **Bengaluru-inspired low-poly environment:** Original procedural geometry and canvas textures featuring bilingual Kannada/English shopfronts, `500 D SILK BOARD` bus stops, animated monsoon rain, puddle ripples, and a live SVG street minimap.
- **Dynamic hazards:** Weaving auto-rickshaws and scooters, oncoming buses and cars, roadblock barricades, and flooded road patches that slow both driving (`18 m/s` → `7 m/s`) and running (`5.2 m/s` → `1.8 m/s`).
- **Emergency radio & AI voice check:** Listen to incoming Call 03, inspect the live OpenVINO AASIST spoof margin and hardware latency, and optionally spend `10 s` (`V`) to verify with a neighbor.
- **On-foot witness & equipment workflow:** Speak with the fruit seller (`E`), choose whether to trust the clearance register, retrieve the ladder from the van locker (or spend `30 s` and `90` points for a support crew), deploy the ladder (`Hold E for 2 s`) beneath the yellow sheet, oversee the `4 s` balcony descent, and escort both sisters to `CITY HOSPITAL` (`+ SAFE POINT`).
- **Time & integrity pressure:** `145 s` response window and `5` vehicle integrity points (`-5 s` and `-60` pts per collision).

### 2D Field Response (*Bengaluru Emergency*)

Implemented in `Field.jsx`, `City.jsx`, and `drive.mjs` as a playable 2D Canvas top-down mode (also serving as the lazy-loaded fallback if WebGL 2 is unavailable):

- **Two structured field shifts:** *01 First Response* (`95 s`, Indiranagar stranded bus rescue) and *02 False Alarm* (`135 s`, Koramangala school depot bus-hoax investigation followed by a Shivajinagar balcony rescue).
- **Navigation & hazards:** Animated turquoise BFS route guidance, full-screen sector map (`M`), horn (`H`) to clear traffic, puddles/potholes, `F` to step out on foot, and touch controls for narrow screens.

### Classic Dispatcher Mode (*Hoax Hour*)

Implemented in `src.jsx`, `Map.jsx`, `Debrief.jsx`, and `engine.mjs`:

- **Three strategy shifts:** *First Response* (3 calls, 1 boat), *False Alarm* (4 calls, 1 boat), and *Hoax Hour* (7 simultaneous calls, 2 boats).
- **Triage under deadlines:** Click calls on the Sector 04 flood map or queue, inspect waveform audio and AASIST margins, `Ask` (`10 s`), `Verify` (`20 s`), `Hold` (`10 s`), `Dispatch` (ties up a rescue boat for `50 s`), or `Dismiss` (`10 s`).
- **Shift Debrief:** Recharts visualization comparing lives saved, verified decisions, missed emergencies, and wasted trips—plus replay with AI assistance toggled on/off and recording provenance (`sources.json`).

### Intel Performance Lab

Accessible directly from every mode (`src.jsx`, `/api/lab`, `benchmark.py`):

- **Runtime switcher:** Choose `AUTO`, `CPU`, or `GPU` (enabled automatically once background Intel GPU verification succeeds).
- **Live on-device benchmark:** Runs `3` warm-ups and `20` interleaved passes on Call 01 comparing the active OpenVINO device against ONNX Runtime CPU, reporting median/p95 latency and maximum logit discrepancy across all 14 game clips.

---

## Featured Mission — The Yellow Sheet

> *"Hello? The stairs are gone. My sister and I are stuck upstairs."* — Call 03, Koramangala

In **The Yellow Sheet**, the official evacuation register marks *Sri Nivas* as cleared—yet a panicked caller reports two sisters trapped above a flooded stairwell. Adding to the uncertainty, the onboard speech detector flags the noisy call as *Possible synthetic speech*.

1. **Emergency Call & AI Analysis:** Listen to Call 03 on the radio (`R`) and inspect the OpenVINO AASIST output (`margin`, device, and inference ms).
2. **Optional Verification (`V`):** Spend `10 s` to check with a neighbor (`+50` pts), or respond immediately (`R`).
3. **Monsoon Drive:** Navigate around two roadblocks, oncoming traffic, and standing water to brake inside the gold bay (`F` to exit).
4. **Witness Investigation:** Walk to the fruit seller (`E`), who confirms shouting above Sri Nivas and points out the yellow cloth hanging from the balcony—then choose whether to trust the clearance log (ending the rescue early) or proceed.
5. **Equipment & Ladder Rescue:** Return to the van's equipment locker (`E`), take the rescue ladder (or request a second crew), walk around the stall, and hold `E` for `2 s` at the yellow sheet.
6. **Evacuation & Clinic Handover:** Wait `4 s` as both sisters climb down the ladder, escort them across the flooded street to `CITY HOSPITAL`, and press `E` to complete the handover.

**Core lesson:** *A suspicious voice flag or noisy audio clip never establishes that an emergency is fake—independent field verification saves lives.*

---

## Artificial Intelligence

*Dispatch 112* integrates a pretrained **AASIST** (*Audio Anti-Spoofing using Integrated Spectro-Temporal Graph Attention Networks*, Jung et al., ICASSP 2022) ONNX model (`aasist.onnx`, `1,615,195` bytes, SHA-256 verified at startup in `app.py`):

- **Preprocessing (`read_pcm` in `app.py`):** Reads 16 kHz mono signed 16-bit PCM WAV, divides by `32768.0` to float32, and truncates or repeats (`np.resize`) to `[1, 64600]` (`4.0375 s`).
- **Execution:** Compiles `aasist.onnx` directly with OpenVINO (`INFERENCE_PRECISION_HINT: f32`).
- **Spoof Margin:** Computes `margin = float(y[0, 0] - y[0, 1])` (spoof logit minus bona fide logit). Positive values favor synthetic speech; negative values favor human speech.
- **Important clarifications:**
  - Predictions come from **real neural network inference**, not hardcoded mock numbers.
  - The project team **did not train AASIST from scratch**; it uses the published ASVspoof 2019 LA ONNX checkpoint.
  - The raw spoof margin is **not a calibrated probability** and has no universal confidence threshold.
  - **Voice authenticity is separate from emergency truth:** scripted story outcomes and scoring follow deterministic game rules (`rescue.mjs`, `drive.mjs`, `engine.mjs`).

```mermaid
flowchart LR
    A["Call Audio WAV\n16 kHz Mono PCM16"] --> B["read_pcm()\nNormalize / 32768\nResize to 1 x 64600"]
    B --> C["OpenVINO FP32 Runtime\naasist.onnx"]
    C --> D["Logits y[0,0], y[0,1]\nmargin = spoof - bona fide"]
    D --> E["Radio HUD Badge\nDevice, ms, Uncalibrated Margin"]
    E --> F["Player Decision\nVerify Witness & Logs"]
```

---

## Intel Technology Integration

Tested hardware configuration: **12th Gen Intel Core i5-12450H**, **Intel UHD Graphics**, **Windows x64** (`OpenVINO 2026.5.1`).

- **Local OpenVINO Runtime:** Loads and verifies `aasist.onnx` via SHA-256 at backend startup (`app.py`), compiling for `CPU` immediately so gameplay is responsive right away.
- **Background Intel GPU Verification:** When `'GPU'` is reported by `core.available_devices` with `'Intel'` in `FULL_DEVICE_NAME` (and `GAME_DEVICE != 'CPU'`), a background thread compiles `aasist.onnx` on `GPU` (`FP32`) and validates it against CPU reference logits on calls `1`, `5`, and `12` (`3` passes each, `atol = 0.001`, identical top class) before marking `GPU` as `Verified`.
- **Automatic CPU Fallback:** `AUTO` runs on `CPU` until `GPU` verification completes, switches to `GPU.0` once verified, and automatically falls back to `CPU` if `GPU` initialization or inference raises an exception.
- **100% Offline Execution:** After installation, OpenVINO inference runs completely locally on Windows with zero external API calls.
- **Hardware & Latency Telemetry:** Every `/api/analyze/<id>` response returns `environment`, `cpu`, `devices`, `device`, `gpu`, `prep` ms, and inference `ms`, displayed directly inside the radio UI and Intel Performance Lab.

> **Scope note:** Intel OpenVINO accelerates the **AASIST speech anti-spoofing neural network inference**; it does **not** accelerate Three.js WebGL 2 3D graphics rendering or frame rate.

---

## Measured Performance

### Live Two-Runtime Comparison (`INTEL_BENCHMARK.md`)

Measured on **Windows x64 · 12th Gen Intel Core i5-12450H · Intel UHD Graphics** using Call `01` (`3` warm-ups + `20` interleaved passes, `FP32`, `[1, 64600]`, synchronous wall-clock inference excluding audio load and model compilation):

| Runtime | Execution Device | Median Latency | p95 Latency | Max Logit Delta (14 clips) |
|---|---|---:|---:|---:|
| **ONNX Runtime (`1.32.0`)** | CPU (`CPUExecutionProvider`) | **102.80 ms** (`102.799 ms`) | `110.416 ms` | `0` (reference) |
| **Intel OpenVINO (`2026.5.1`)** | Intel UHD Graphics (`GPU.0`) | **55.82 ms** (`55.820 ms`) | `56.521 ms` | `0.00000382` |

- **Measured improvement:** **1.84× inference speedup** (`45.7%` lower median inference latency).
- **Methodology caveat:** This primary comparison changes **both the inference runtime and the execution device** (`ONNX Runtime CPU` vs. `OpenVINO GPU`) and excludes initial GPU compilation time. It is not an isolated CPU-vs-CPU software framework benchmark. Live measurements inside the Intel Performance Lab vary with thermal state and background workloads (for example, `61.74 ms` OpenVINO GPU vs. `119.39 ms` ONNX CPU in the captured screenshot below).

<details>
<summary>Separate Three-Runtime Reference Benchmark (<code>benchmark.py</code> on i5-12450H)</summary>

| Runtime | Execution Device | Median Latency | p95 Latency | Max Absolute Logit Difference |
|---|---|---:|---:|---:|
| ONNX Runtime | CPU | `103.626 ms` | `145.278 ms` | `0` |
| OpenVINO | CPU | `162.594 ms` | `189.217 ms` | `0.00000238` |
| OpenVINO | Intel UHD GPU | `56.180 ms` | `57.755 ms` | `0.00000381` |

*Source: [INTEL_BENCHMARK.md](INTEL_BENCHMARK.md).*

</details>

---

## Model Evaluation and Limitations

All evaluations use the identical OpenVINO `CPU` (`FP32`) pipeline (`evaluate.py`, `audit.py`) with fixed decision rule `spoof logit - bona fide logit > 0` (uncalibrated zero-margin split, no dataset-specific threshold fitting):

| Evaluation Set | Samples (Human / Synthetic) | Confusion Matrix (`TN, FP, FN, TP`) | Accuracy | Key Finding |
|---|---:|---|---:|---|
| **ASVspoof2019 LA subset** (`audit.py`) | `100` (`14` / `86`) | `14, 0, 5, 81` | **95%** | Imbalanced in-domain subset (`86` spoofs, `14` genuine); `0%` FPR, `5.81%` FNR |
| **Mixed gameplay recordings** (`evaluate.py`) | `14` (`7` / `7`) | `1, 6, 0, 7` | **57.14%** | **6 of 7 genuine human recordings** were misclassified as synthetic (`85.71%` FPR) |
| **External speech sample** (`external.py`) | `20` (`10` / `10`) | `4, 6, 6, 4` | **40%** | Single-speaker LibriSpeech vs. synthetic prompts (`60%` FPR, `60%` FNR) |

<details>
<summary>Additional Evaluation Details & Reproducibility Notes</summary>

- **Original Windows synthetic demo set (`14` synthetic, `0` human):** `92.86%` accuracy (`13/14` detected as synthetic, `1` false negative; `113.37 ms` mean / `108.12 ms` median CPU). Retained for provenance only.
- **Runtime agreement ≠ accuracy:** ONNX Runtime CPU and OpenVINO CPU agreed on **120 / 120** decisions across the `20` external and `100` LA clips (`max logit delta 0.00000477`), confirming correct runtime parity while underscoring genuine model generalization limits.
- **Why this matters to gameplay:** High false-positive rates on real microphone recordings directly motivate why the game requires witness and log verification rather than treating a synthetic flag as proof of a hoax. See [EVALUATION.md](EVALUATION.md) and [AUDIT.md](AUDIT.md).

</details>

---

## Technology Stack

| Layer | Technologies Used |
|---|---|
| **Frontend** | React (`19.3.1`), Three.js (`0.180.0`), React Three Fiber (`9.4.0`), JavaScript (ES Modules), Vite (`7.3.8`), Tailwind CSS (`4.3.5`), Framer Motion (`12.43.0`), Recharts (`3.11.3`), Lucide React, Web Audio API |
| **Backend** | Python (`3.14`), Flask (`3.1.3`), NumPy (`2.5.5`), Waitress (`3.0.2`) |
| **AI & Benchmarking** | AASIST (`aasist.onnx`), ONNX, Intel OpenVINO (`2026.5.1`), ONNX Runtime (`1.32.0`) |
| **Distribution & Tooling** | Git, GitHub, Docker (`node:24-bookworm-slim`, `python:3.14-slim-bookworm`, `espeak-ng`), Render, C# Windows launcher (`Launch_Dispatch112.exe`), Playwright (`1.66.0`) |

---

## System Architecture

```mermaid
flowchart TB
    P["Player (Browser + Keyboard/Mouse)"] --> R["React 19 Game Client (src.jsx)"]
    R --> G3["3D Rescue Mode\nThree.js / R3F (Rescue, Chase, District, Actors)"]
    R --> G2["2D Field & Classic Modes\nCanvas & Map (Field, City, Map, Debrief)"]
    G3 -->|"HTTP /api/analyze/3"| F["Flask API + Waitress WSGI (app.py)"]
    G2 -->|"HTTP /api/analyze/1..14"| F
    R -->|"POST /api/lab"| F
    F --> PRE["read_pcm(): 16 kHz Mono WAV -> 1 x 64600 FP32"]
    PRE --> OV{"OpenVINO FP32 (aasist.onnx)"}
    OV -->|"Local Windows Intel PC (Verified)"| GPU["Intel UHD Graphics (GPU.0)\nAuto-fallback to CPU"]
    OV -->|"Render Docker Host (GAME_DEVICE=CPU)"| CPU["Host CPU Execution"]
    PRE -->|"Benchmark Only (benchmark.py)"| ORT["ONNX Runtime CPU Baseline"]
    GPU --> RES["JSON: spoof margin, ms, device"]
    CPU --> RES
    ORT --> RES
    RES --> DEC["Advisory Radio Panel -> Player Verifies Evidence & Acts"]
```

- **Local Windows Configuration:** Runs `app.py` via Waitress on `127.0.0.1:5112`, automatically verifying `Intel UHD Graphics` (`GPU.0`) in the background while serving initial requests on `CPU`.
- **Hosted Docker Configuration (`Dockerfile`):** Builds the Vite frontend and generates `14` synthetic English clips with `espeak-ng`, sets `GAME_DEVICE=CPU` and `GAME_ENV="Hosted server"`, and serves via `waitress-serve --listen=0.0.0.0:${PORT:-10000} app:app`.

---

## Screenshots

| Main Menu | 3D Monsoon Driving & Minimap |
|---|---|
| ![Main menu](docs/screenshots/hero-menu.jpg) | ![3D driving](docs/screenshots/3d-driving.jpg) |

| Emergency Radio & OpenVINO GPU Check | Eyewitness Investigation (Fruit Stall) |
|---|---|
| ![Radio and AI analysis](docs/screenshots/radio-ai-analysis.jpg) | ![Witness interaction](docs/screenshots/witness-stall.jpg) |

| Balcony Ladder Rescue | Civilian Escort to City Hospital |
|---|---|
| ![Ladder rescue](docs/screenshots/ladder-rescue.jpg) | ![Civilian escort](docs/screenshots/clinic-escort.jpg) |

| Mission Review & Scoring | Intel Performance Lab (`GPU.0` vs ONNX CPU) |
|---|---|
| ![Mission results](docs/screenshots/mission-results.jpg) | ![Intel Performance Lab](docs/screenshots/intel-lab.png) |

| 2D Field Response (*Bengaluru Emergency*) | Classic Dispatcher Mode (*Hoax Hour*) |
|---|---|
| ![2D Field Response](docs/screenshots/2d-field-response.jpg) | ![Classic Dispatcher](docs/screenshots/classic-dispatcher.jpg) |

---

## Quick Start

### Option A — Play Online

Open the live Render deployment in a desktop browser with WebGL 2 enabled:

**https://dispatch112-monsoon-rescue.onrender.com**

*Note: Hosted on Render's Docker runtime (`GAME_DEVICE=CPU`). Free/idle instances may experience a cold-start delay on first page load while the container wakes and OpenVINO compiles the model; availability depends on Render service status.*

### Option B — Portable Windows Package

If you have the portable `Dispatch112-Windows.zip` distribution:

1. Extract the entire ZIP archive to a local folder (do not run directly from inside the ZIP preview).
2. Double-click **`Launch_Dispatch112.exe`**.
3. Wait a few seconds for OpenVINO initialization; your default browser will open `http://127.0.0.1:5112` automatically (or an alternate free port if `5112` is busy).
4. Keep the launcher console window open while playing; close it or press `Ctrl+C` to stop the server.

*(No manual Python or Node.js installation is required. Includes synthetic demo audio only.)*

### Option C — Run from Source (Windows PowerShell)

**Prerequisites:** Windows x64, PowerShell 7 (or Windows PowerShell), Python 3.14 (`py` launcher), Node.js 24 (`npm`), and English Windows speech voices (`System.Speech`).

```powershell
git clone https://github.com/ajayece24-code/Dispatch112.git
cd Dispatch112
git switch monsoon-polish

# Installs Python + npm dependencies, generates synthetic narration, and builds dist/
.\setup.ps1

# Starts local Waitress server at http://127.0.0.1:5112
.\start.ps1
```

Then open **`http://127.0.0.1:5112`** in Microsoft Edge, Chrome, or Firefox.

<details>
<summary>Manual Source Setup & Development Mode</summary>

```powershell
py -3.14 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
npm.cmd ci
.\voices.ps1
.\.venv\Scripts\python.exe degrade.py
.\.venv\Scripts\python.exe audio_tools.py backup
npm.cmd run build
.\.venv\Scripts\python.exe app.py
```

For Vite hot-reload during frontend development, leave `.\start.ps1` running in one terminal and run `npm.cmd run dev` in a second terminal. To force CPU-only execution locally, set `$env:GAME_DEVICE='CPU'` before starting `app.py`.

</details>

---

## Game Controls

| Key / Input | Monsoon Rescue 3D | 2D Field Response | Classic Dispatcher |
|---|---|---|---|
| `W` / `S` | Accelerate / Brake & Reverse · Walk N/S | Accelerate / Brake & Reverse · Walk N/S | — |
| `A` / `D` | Steer Left/Right · Walk W/E | Steer Left/Right · Walk W/E | — |
| `Space` | Hard brake | Handbrake / Stop | — |
| `F` | Exit rescue van (in parking bay) | Exit / Re-enter van | — |
| `E` | Talk / Locker / Hold `2 s` for ladder / Handover | Investigate / Rescue at target | — |
| `R` | Accept radio / Open radio log | Accept / Open radio log | — |
| `V` | Verify with neighbor (`-10 s`) | Verify evidence (`-8 s`) | Verify button (`20 s`) |
| `H` | Sound horn | Sound horn (warn traffic) | — |
| `M` | — | Toggle full-screen route map | — |
| `Esc` | Pause / Resume | Pause / Resume | Close modal |
| Mouse Drag / Wheel | Orbit look / Camera zoom | — | Select map marker / queue |

---

## Testing and Verification

Verified locally on Windows 11 x64 (`12th Gen Intel Core i5-12450H`, `Intel UHD Graphics`):

| Test Suite | Command | Scope & Latest Observed Result |
|---|---|---|
| **JavaScript Unit Tests** | `npm.cmd test` | **10 / 10 passed** (`engine.test.mjs`, `drive.test.mjs`, `rescue.test.mjs`) |
| **Production Bundle** | `npm.cmd run build` | **Passed** (`2,731` Vite modules built to `dist/`) |
| **Python Unit Tests** | `.\.venv\Scripts\python.exe -m unittest discover -v` | **9 / 9 passed** (`test_api.py` + `test_audio.py`) |
| **3D E2E Journey** | `$env:DISPATCH_TEST_URL='http://127.0.0.1:5112'; .\.venv\Scripts\python.exe premium_smoke.py` | **Passed** — Radio (`OpenVINO GPU.0`), driving, witness, ladder, escort, clinic handover, restart |
| **2D Field E2E Journey** | `$env:DISPATCH_TEST_URL='http://127.0.0.1:5112'; .\.venv\Scripts\python.exe field_smoke.py` | **Passed** — `First Response` & `False Alarm` with keyboard input & audio/AI checks |
| **Classic & Lab E2E** | `$env:DISPATCH_TEST_URL='http://127.0.0.1:5112'; .\.venv\Scripts\python.exe smoke.py` | **Passed** — All 3 shifts, Intel Lab benchmark, and `390×844` mobile viewport |
| **Portable Windows EXE** | Extracted `Dispatch112-Windows.zip` → `Launch_Dispatch112.exe --no-browser` | **Passed** — Verified `/health`, `GPU.0` inference, `/api/lab`, synthetic `sources.json`, `404` checks, and all 3 Playwright smoke scripts |

*(Note: `premium_smoke.py`, `field_smoke.py`, and `smoke.py` require `playwright==1.66.0` and Microsoft Edge.)*

---

## Repository Structure

```text
Dispatch112/
├── Actors.jsx              # Procedural faceted human rigs & animation (responder, vendor, sisters)
├── Chase.jsx               # R3F 3D game loop, camera rig, rain/ripples, ladder & escort logic
├── District.jsx            # Procedural Bengaluru streetscape, Kannada/English signs & vehicles
├── Rescue.jsx              # 3D mission HUD, SVG minimap, Web Audio SFX & radio/decision overlays
├── rescue.mjs              # 3D driving/on-foot physics, traffic, collision & scoring state machine
├── Field.jsx               # 2D Field Response UI & game loop
├── City.jsx                # 2D procedural city renderer
├── drive.mjs               # 2D driving physics & BFS route planner
├── src.jsx                 # App root, Intel Performance Lab UI & Classic Dispatcher console
├── Map.jsx                 # Sector 04 interactive SVG flood map
├── Debrief.jsx             # Shift debrief analytics (Recharts) & recording provenance view
├── engine.mjs              # Classic Dispatcher simulation rules
├── missions.json           # Scripted emergency calls across all shifts
├── app.py                  # Flask + Waitress API, OpenVINO CPU/GPU runtime & PCM preprocessing
├── benchmark.py            # OpenVINO vs. ONNX Runtime interleaved benchmarking
├── audio_tools.py          # Offline WAV conversion, synthetic backup & consent-gated import
├── hosted_audio.py         # Docker build-time synthetic speech generation (eSpeak NG)
├── degrade.py              # Deterministic background hiss for calls 03 & 09
├── evaluate.py             # Offline OpenVINO CPU evaluation metrics
├── audit.py                # ASVspoof2019 LA 100-clip correctness & runtime parity audit
├── external.py             # External LibriSpeech / synthetic sample fetcher
├── aasist.onnx             # Pretrained AASIST ONNX checkpoint (MIT; SHA-256 verified)
├── AASIST-LICENSE          # MIT license for NAVER CLOVA AASIST
├── Dockerfile              # Multi-stage Node 24 + eSpeak NG + Python 3.14 CPU image
├── Procfile                # Alternate Waitress entrypoint for prebuilt hosts
├── setup.ps1 / start.ps1   # Windows PowerShell setup & local server scripts
├── voices.ps1              # Offline Windows System.Speech synthetic narration generator
├── docs/screenshots/       # Compressed gameplay and Intel Lab documentation screenshots
├── *.test.mjs / test_*.py  # JavaScript & Python unit test suites
└── *_smoke.py              # Automated Playwright end-to-end verification scripts
```

*(Private human recordings in `private/`, generated `public/audio/`, `dist/`, `.venv/`, and `node_modules/` are excluded by `.gitignore` and `.dockerignore`.)*

---

## Deployment

| Target | Runtime & Inference | Audio Pack | Notes |
|---|---|---|---|
| **Render Web Service** (`Dockerfile`) | Linux x86-64, Python 3.14, Waitress, **OpenVINO CPU** (`GAME_DEVICE=CPU`) | 14 build-time synthetic English clips (`espeak-ng`) | No GPU acceleration on hosted server. `/api/lab` peaks at ~`664 MB` RSS (`1.24 GB` commit) on Windows x64 CPU measurements; `2 GB RAM` recommended. |
| **Portable Windows x64** (`Launch_Dispatch112.exe`) | Isolated Python 3.14, Waitress, **OpenVINO Intel GPU (`AUTO` → `GPU.0`) or CPU fallback** | 14 synthetic clips (`private/synthetic`) | Runs offline without installing Python or Node; preserves local Intel demo capabilities. |

---

## Privacy and Responsible AI

- **No private recordings in Git or public distributions:** Both the public Git repository, the Docker image, and the portable Windows ZIP exclude `private/`, `.env*`, credentials, and all human voice takes. Public builds ship exclusively with generated synthetic audio (`14/14` verified in `sources.json`).
- **Advisory AI only:** AASIST scores never block player dispatch or dismissal decisions.
- **Content neutrality & harm avoidance:** Genuine human voices can deliver false reports, and synthetic or assistive speech devices can communicate real, urgent emergencies.
- **Scope boundary:** *Dispatch 112* is an educational game and AI literacy prototype—never use it for real emergency triage or dispatch.

---

## Future Scope

*The items below represent potential future work beyond the frozen competition submission:*

- Additional Bengaluru flood scenarios and multi-district street layouts.
- Multilingual emergency calls, including full **Kannada** speech audio and voice-over support.
- Improved anti-spoofing model generalization across noisy telephone codecs, assistive speech devices, and diverse accents.
- Enhanced pedestrian/NPC behavior, richer environmental geometry, and expanded accessibility controls (full screen-reader & remappable key support).
- Formal educational user studies to measure misinformation-awareness learning outcomes.
- Cross-generation Intel hardware profiling (Core Ultra NPU/Arc iGPU comparisons).

---

## Competition Alignment

*Mapping of implemented capabilities to the Game for Good 2026 — Track 3 criteria:*

| Criterion | Weight | How *Dispatch 112* Addresses It |
|---|---:|---|
| **Creativity and gameplay innovation** | 3 pts | Combines third-person 3D monsoon rescue, radio investigation, witness verification, and a 2D/strategy fallback around conflicting AI vs. human evidence. |
| **Real-world relevance and potential impact** | 2 pts | Illustrates disaster misinformation, assistive-speech false positives, and scarce-resource trade-offs without replacing human judgment. |
| **Meaningful Intel technology integration** | 3 pts | Uses OpenVINO `2026.5.1` on-device to compile and run `aasist.onnx`, verifies Intel UHD Graphics (`GPU.0`) against CPU logits at startup, provides automatic CPU fallback, and exposes live Intel Performance Lab benchmarking. |
| **Technical execution and measurable demonstration** | 2 pts | Ships 19 passing unit tests, 3 Playwright E2E smoke suites, reproducible OpenVINO vs. ONNX Runtime benchmarks (`1.84×` speedup), transparent confusion-matrix audits (`EVALUATION.md`, `AUDIT.md`), Render Docker deployment, and a standalone `Launch_Dispatch112.exe` Windows package. |

---

## Acknowledgements and Licensing

- **AASIST Model:** [NAVER CLOVA AASIST](https://github.com/clovaai/aasist) (Jung et al., ICASSP 2022) and the [Hugging Face ONNX export](https://huggingface.co/SpeechAntiSpoofingBenchmarks/AASIST), licensed under the **MIT License** (see [AASIST-LICENSE](AASIST-LICENSE)).
- **Intel OpenVINO:** [OpenVINO Toolkit](https://docs.openvino.ai/) for local CPU and verified Intel GPU neural network execution.
- **Open-Source Libraries:** React, Three.js, React Three Fiber, Vite, Tailwind CSS, Framer Motion, Recharts, Lucide, Flask, Waitress, NumPy, ONNX Runtime, and eSpeak NG (build-time synthetic narration only in Docker).
- **Competition & Institution:** Built for **Game for Good 2026** (Track 3 — Humanity XP: Open Innovation), **CMR Institute of Technology**.
- **Repository License Note:** Third-party components retain their respective open-source licenses (`AASIST-LICENSE` covers `aasist.onnx`). No separate root repository `LICENSE` file is currently included.

---

**AI assists the investigation. Human judgment determines the action.**

*Every second counts. Not every voice can be trusted. Every life matters.*
