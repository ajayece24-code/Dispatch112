# Deployment

## Competition PC

Use setup.ps1 and start.ps1 on the Intel Windows demonstration PC. Waitress serves the UI and CPU API on loopback at port 5112. Use the local Intel Lab for evidence. Setup generates narration for local playback. No recordings are tracked in Git.

## Optional public URL

The included Procfile targets a process host with Python 3.14, Node 24, a PORT variable and compatible OpenVINO CPU support. Run pip install -r requirements.txt and npm ci at build time. Supply 14 redistribution-cleared, transcript-matched WAVs named 1.wav through 14.wav in public/audio before npm run build. Use mono 16 kHz PCM16. Do not publish local speech output without confirming rights. Update the synthetic narration disclosures if using human recordings. The deployment artifact needs dist, app.py, aasist.onnx and AASIST-LICENSE.

Use a managed HTTPS reverse proxy, constrain request rates on /api and restrict /api/lab to presenters. Check /api/status, play a clip and compare its score with /api/analyze/1 for call 01. A static-only copy of dist has no inference. A missing audio asset leaves the transcript playable.

No public deployment has been verified. Browser clients use the server's execution device. Verify server hardware and competition eligibility separately before making any Intel claims. The local exercise remains the demonstration target.
