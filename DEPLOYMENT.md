# Local and public delivery

For the 3D candidate, use premium-3d-gameplay instead of gameplay-redesign in the Git and Render branch selections below. Keep the prior build available until the new URL passes the checks. The Docker allowlist includes rescue.mjs and the JSX scenes. The 3D mission requires a desktop browser with WebGL 2 and keyboard. After deploying, run premium_smoke.py with DISPATCH_TEST_URL set to the candidate URL in addition to the fallback tests. Never upload local dist or private audio.

Use [Windows setup](README.md) on the Intel demonstration PC. The local server listens only on 127.0.0.1:5112. The separate public build uses Docker and Render. It runs Flask, Waitress, the same UI and CPU detector on the host. No public URL exists until deployment. Host processor and operating system do not establish competition compliance. Use the Windows PC for judging.

## GitHub publication by repository owner

Sign in to GitHub and create an empty repository named Dispatch112 without initializing files. Review visibility and commit author information. Use Git Credential Manager for HTTPS authentication. In PowerShell from the project root run once after publication is authorized.

```powershell
git switch gameplay-redesign
git status --short
git ls-files | Select-String '^(private|dist|public/audio)/|\.(wav|webm|mp3|m4a|flac|ogg)$|\.env$|sources\.json$'
$owner = Read-Host 'GitHub owner'
git remote add origin "https://github.com/$owner/Dispatch112.git"
git push -u origin gameplay-redesign
```

Expect an empty working tree and no private matches. Stop if unexpected files appear. The preserved master branch and the development branch share the original history. No Git LFS is needed for the 1,615,195-byte MIT model. See AASIST-LICENSE.

## Render web service

1. Create a Render account. Connect GitHub and grant access to this repository. Choose New → Web Service and select Dispatch112. Use branch gameplay-redesign and Docker runtime, repository root, default Dockerfile. Leave the Docker command blank. The Procfile is for a separate prebuilt install only.
2. Choose Linux x86-64. Start with 2 GB RAM as a planning estimate and monitor actual peak during Lab and concurrent calls. No cloud memory minimum has been verified. Docker sets GAME_DEVICE=CPU. The model is bundled with its license and checked against SHA-256 on startup, with no live model download. Check current plan pricing before confirming. Set health check path /health. No environment secrets are needed. The container listens on PORT and labels inference Hosted server.
3. Deploy and inspect the log for model compilation. Build stages create the UI and 14 synthetic English clips with eSpeak NG. The final non-root image contains compiled UI, generated narration, backend, runtime dependencies, model and license. The Docker context allowlist excludes local voices, backups and evaluation sets. The hosted demo intentionally stays synthetic even after local imports. Review any distribution requirements before distributing container images.
4. Copy the assigned HTTPS URL. Use the following checks from the Windows PC after the instance is warm. Install the README browser-test dependency first. The Lab is compute intensive. Apply host rate limits before broad promotion and monitor resource use.

```powershell
$url = (Read-Host 'Paste the Render HTTPS URL').TrimEnd('/')
Invoke-RestMethod "$url/health"
Invoke-RestMethod "$url/api/status"
Invoke-RestMethod "$url/api/analyze/5"
Invoke-RestMethod "$url/api/lab" -Method Post
Remove-Item Env:CHECK_MIXED -ErrorAction SilentlyContinue
$env:EXPECT_DEVICE = 'CPU'
$env:DISPATCH_TEST_URL = $url
.\.venv\Scripts\python.exe field_smoke.py
.\.venv\Scripts\python.exe smoke.py
Remove-Item Env:DISPATCH_TEST_URL, Env:EXPECT_DEVICE
```

Require ready=true, numeric margins, visible server CPU, successful playback and all shifts passing. Check /app.py, /aasist.onnx and /private/external/labels.json return 404. Try the public URL signed out from a second network. Do not submit until verified. Docker was unavailable on the development PC. The Docker build and cloud runtime still need testing.

[Render web service documentation](https://render.com/docs/web-services)
