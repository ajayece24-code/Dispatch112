# Intel performance • 14 December 2026

Windows, Core i5-12450H and Intel UHD Graphics. OpenVINO 2026.5.1 exposed CPU and GPU only. No NPU appeared. ONNX Runtime 1.32.0 CPU is the reference.

Run .\.venv\Scripts\python.exe benchmark.py after setup. This optional command compiles the integrated GPU and may take over a minute. The in-game Lab runs a fresh two-runtime CPU comparison and includes a separate recorded three-runtime result.

| Runtime | Median ms | p95 ms | Max absolute logit difference |
|---|---:|---:|---:|
| ONNX Runtime CPU | 103.626 | 145.278 | 0 |
| OpenVINO CPU | 162.594 | 189.217 | 0.00000238 |
| OpenVINO GPU | 56.180 | 57.755 | 0.00000381 |

Each runtime processes the same preloaded call 01 tensor after three warm-ups. Twenty sequential timed passes per runtime rotate execution order. NumPy linear percentile, wall clock, synchronous inference including output retrieval, excluding audio loading and compilation. Output comparison uses both logits on all 14 original Windows clips. Runtime defaults for thread pools may affect contention. Latency changes with power and system load.

The CPU and GPU advertise FP32 and INT8. GPU also advertises FP16. The test fixes the model shape at 1 × 64600 and requests FP32. Quantization was deferred because the sample cannot support reliable calibration. The GPU had a lower warm median on this PC. This excludes its lengthy initial setup. Gameplay retains CPU for predictable startup and device compatibility. No cloud performance is inferred.
