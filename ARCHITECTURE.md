# Architecture

React and Framer Motion render the shift in src.jsx. Tailwind and style.css handle layout. Map.jsx draws schematic roads, selectable incidents and a widening flood zone. Debrief.jsx loads Recharts only on completion.

missions.json contains authored events and story outcomes. engine.mjs copies state before valid actions, allocates the first free boat, advances the clock, expires open calls and skips idle intervals. No wall-clock or classifier input affects the transition. The client bundle exposes story answers, suitable for local play only. The browser retains the last summary for each mission and assistance setting in local storage.

Flask serves dist through Waitress. GET /api/status returns runtime readiness and devices. GET /api/analyze/1 through /14 read fixed files. POST /api/lab compares local runtimes. A process lock serializes inference and protects the benchmark. The browser times out after 20 seconds for calls and 90 seconds for the full Lab. A missing model produces 503 and leaves manual play available. The model never receives scenario fields. audio_tools.py stores source confirmations and SHA-256 values separately in public/audio/sources.json. The debrief reads this file. Lab benchmarks the selected runtime against ONNX CPU. Auto selects a verified Intel GPU when available. A GPU exception triggers a CPU retry. The labelled Windows comparison is a recorded snapshot. Audio decoding for waveform display uses Web Audio.

The lab is compute intensive. Apply rate limits before public exposure. No caller uploads, accounts, or external speech services are required.
