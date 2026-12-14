# AASIST evaluation • 14 December 2026

Run the following after Windows setup. The first command fetches public evaluation excerpts into ignored private/external. The second evaluates available sets separately. No game audio is uploaded.

```powershell
.\.venv\Scripts\python.exe external.py
.\.venv\Scripts\python.exe evaluate.py
```

The positive class is synthetic, defined by spoof logit minus bona fide logit above zero. Labels come from corpus provenance or confirmed recording imports. Story roles never enter the calculation. The same OpenVINO CPU pipeline processes all sets. Each set gets one initial untimed pass and one measured inference per file excluding decoding.

| Set | Human / synthetic | TN / FP / FN / TP | Accuracy | Precision | Recall | F1 | FPR | FNR | Mean / median ms |
|---|---|---|---|---|---|---|---|---|---|
| External | 10 / 10 | 4 / 6 / 6 / 4 | 40% | 40% | 40% | 0.400 | 60% | 60% | 106.12 / 106.02 |
| Mixed Windows demo | 7 / 7 | 1 / 6 / 0 / 7 | 57.14% | 53.85% | 100% | 0.700 | 85.71% | 0% | — / 107.868 |
| Original Windows demo | 0 / 14 | 0 / 0 / 1 / 13 | 92.86% | 100% | 92.86% | 0.963 | undefined | 7.14% | 113.37 / 108.12 |

Confusion matrix rows are actual human and synthetic. Columns are predicted human and synthetic. The mixed demo matrix is [[1, 6], [0, 7]]. The reported evaluation run measured a median of 107.868 ms on CPU. Its mean was not supplied. A separate final verification run reproduced all classifications with 142.788 ms mean and 136.063 ms median CPU inference time. Timing varies with system load. Eight of fourteen classifications were correct. Six of seven human voices were flagged as synthetic. This small local sample cannot establish general reliability. Audio source and fictional emergency truth are separate. The original all-synthetic run is retained for provenance and has no human negatives. The hosted build generates its own synthetic voices and is outside these measurements.

See [the audit](AUDIT.md) for the separate 100-clip ASVspoof LA result and source verification.

## External sample and limits

Rows 0–9 from each test split via Hugging Face datasets-server, converted to mono 16 kHz PCM16. See evaluation-samples.json for IDs and converted hashes. Source excerpts remain private. Both datasets list [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

- [LibriSpeech by Panayotov et al., OpenSLR](https://huggingface.co/datasets/openslr/librispeech_asr), clean configuration. All ten readings are from one speaker and chapter.
- [English Synthetic Speech Corpus by ivandirndrio](https://huggingface.co/datasets/ivandirndrio/english-synthetic-speech-corpus), batch1. Five prompts, each in two synthesized voices.

This convenience sample is external to the game. Training overlap has not been audited. Source, language, text, speaker and recording conditions are confounded with class. The sample cannot estimate performance on emergency lines or in Bengaluru. Neither a positive nor a negative score validates an incident. Use independent evidence. Future work needs more speakers, matched prompts, multiple languages and held-out telephone channels.
