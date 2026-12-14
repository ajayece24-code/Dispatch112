# Seven manual recordings

File | Mission and fictional location | Fictional role | Exact dialogue
---|---|---|---
1.wav | First Response / Indiranagar | Human | The water is up to the bus windows. Three of us are on the roof.
3.wav | First Response / Koramangala | Human · static | Hello? The stairs are gone. My sister and I are stuck upstairs.
4.wav | False Alarm / Koramangala | Human hoax | Send every boat. A whole school bus went under.
7.wav | False Alarm / Richmond Town | Human | The clinic generator is out. Four patients are stranded.
9.wav | Hoax Hour / Richmond Town | Human · static | Can you hear me? Three of us in a van. It is starting to float.
11.wav | Hoax Hour / Indiranagar | Human hoax | There is a family trapped on the stadium lights. Hurry!
12.wav | Hoax Hour / Ulsoor | Human | Five of us on the warehouse roof. The wall is cracking.

## Local recording shortcut

Open record.html directly in Microsoft Edge on the laptop. Select a call, confirm consent and allow microphone use. Record, stop and play back the take. Use Re-record to replace an unsaved take. Save each numbered WebM to private/recordings or move it there from Downloads. ID 1 can be 1.webm instead of 1.wav and similarly for the other calls. The converter produces the numbered WAV files. No upload endpoint is involved. Keep one take per number and follow the import command below. The browser download may leave a copy in Downloads.

## Windows workflow

The private Windows installation has all seven imported takes. Fresh installs and the public Docker build start with synthetic voices. The roles above describe fictional characters. Choose real volunteers performing their own voices. Get permission for local demonstration and separate permission for any publication. Keep consent records private. Never call an emergency number. Use Windows Sound Recorder offline and listen back to each take. Speak clearly for 1–30 seconds with little leading silence. The detector considers only the first 4.04 seconds. Read the line verbatim. For 3 and 9 use a little background hiss if desired.

After setup use File Explorer to copy each take to private/recordings. Show extensions. Keep the number and the true extension, for example 4.m4a. WAV, M4A, MP3, FLAC, WebM and OGG are supported. Only one file per number. The seven selected IDs include both human hoaxes. Calls 5 and 10 stay synthetic assistive reports of genuine emergencies. Call 14 remains a synthetic portrayal of a human role.

Run from the project root after personally confirming every submitted take is consented human speech matching its script. Conversion checks format, duration, signal, excessive clipping and duplicates. A converter cannot certify who spoke or validate consent.

```powershell
.\.venv\Scripts\python.exe audio_tools.py import --confirm-consent
if ($LASTEXITCODE) { throw 'Fix recordings before building' }
npm.cmd run build
.\.venv\Scripts\python.exe evaluate.py
```

Refresh the game. Verify the counts and listen to call 04. Its debrief should show a human recording and a fictional hoax. Verify call 05 remains synthetic and genuine. Imports may be partial. Missing takes keep their existing labels. Active clips are mono 16 kHz signed 16-bit WAV. Never replace them by hand. Store originals safely. Backups live in private/synthetic and stay outside the build. To revert all clips without deleting submitted takes run the following.

```powershell
.\.venv\Scripts\python.exe audio_tools.py restore
npm.cmd run build
```

Keep the rebuilt local dist directory private. It contains any imported voices. The Docker recipe generates its own synthetic pack.
