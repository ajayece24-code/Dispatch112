# AASIST correctness audit · 14 December 2026

## Reproduce

From the project root after setup run the following in PowerShell. The datasets are downloaded only for evaluation. ASVspoof excerpts and the generated labels and checksums stay under ignored private/asv2019.

```powershell
.\.venv\Scripts\python.exe external.py
.\.venv\Scripts\python.exe audit.py --fetch
.\.venv\Scripts\python.exe audit.py
.\.venv\Scripts\python.exe evaluate.py
```

## Implementation review

- [Official label generation and pad](https://github.com/clovaai/aasist/blob/main/data_utils.py) maps spoof to 0 and bona fide to 1. The [model head](https://github.com/clovaai/aasist/blob/main/models/AASIST.py) returns two logits. [Official evaluation](https://github.com/clovaai/aasist/blob/main/main.py) ranks by column 1. It does not establish a universal zero threshold for deployment.
- The game uses logit 0 minus logit 1. A positive value favors spoof. This fixed rule is equivalent to choosing the larger logit, or a spoof softmax share above 0.5. Exact ties are treated as genuine. Softmax preserves order and does not calibrate the score. The audit checked stable softmax argmax on the sampled clips. No threshold fitting, score inversion or input changes were made. This fixed operating point differs from an equal-error-rate benchmark.
- [ONNX distribution](https://huggingface.co/SpeechAntiSpoofingBenchmarks/AASIST) expects mono 16 kHz raw float32. FFmpeg downmixes imports, resamples and writes PCM16. The reader validates format, divides signed samples by 32768, takes the first 64600 samples or repeats a shorter waveform and crops. Shape is [1,64600]. This mirrors SoundFile PCM16 scaling and upstream evaluation padding. No peak or per-clip standardization. Tests cover short and long inputs and stereo conversion. ONNX Runtime and OpenVINO were compared directly. Original PyTorch weights were not independently re-exported.
- The [ASVspoof2019 LA evaluation package](https://huggingface.co/datasets/SpeechAntiSpoofingBenchmarks/ASVspoof2019_LA) credits the [ASVspoof 2019 challenge](https://www.asvspoof.org/index2019.html) and lists ODC-By. Its dataset label indices are reversed relative to the network. The audit reads class names before mapping. No audio is redistributed.

For the separate 14-call mixed Windows evaluation, see [demo results](EVALUATION.md). The LA benchmark below is unchanged.

## Fixed-threshold results

Positive means spoof. Matrix order TN, FP, FN, TP. The original sample has ten readings from one speaker and ten synthetic clips from two voices. The separate LA sample uses test rows 0–99 in published order, selected before scoring.

| Sample | Matrix | Accuracy | Precision | Recall | F1 | FPR | FNR | Maximum CPU runtime logit difference |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Original 20 before and after | 4, 6, 6, 4 | 40% | 40% | 40% | .400 | 60% | 60% | 0.00000322 |
| LA evaluation 100 | 14, 0, 5, 81 | 95% | 100% | 94.19% | .970 | 0% | 5.81% | 0.00000477 |

ONNX Runtime CPU and OpenVINO CPU agreed on all 120 decisions. No class or preprocessing defect was found. The results support sensitivity to dataset and recording conditions. They cannot establish which acoustic factors caused the errors. The LA sample contains 86 spoofs and only 14 genuine recordings. Neither sample estimates reliability on real flood calls. An assistive voice can report danger and an ordinary human voice can spread misinformation. Treat the model as experimental.
