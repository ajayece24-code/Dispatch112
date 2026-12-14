# Intel performance • 14 December 2026

Windows, Core i5-12450H and Intel UHD Graphics. OpenVINO 2026.5.1 exposed CPU and GPU only. No NPU appeared. ONNX Runtime 1.32.0 CPU is the reference.

Run .\.venv\Scripts\python.exe benchmark.py after setup. This optional command compiles the integrated GPU and may take over a minute. The in-game Lab runs a fresh two-runtime CPU comparison and includes a separate recorded three-runtime result.

| Runtime | Median ms | p95 ms | Max absolute logit difference |
|---|---:|---:|---:|
| ONNX Runtime CPU | 103.626 | 145.278 | 0 |
| OpenVINO CPU | 162.594 | 189.217 | 0.00000238 |
| OpenVINO GPU | 56.180 | 57.755 | 0.00000381 |

Each runtime processes the same preloaded call 01 tensor after three warm-ups. Twenty sequential timed passes per runtime rotate execution order. NumPy linear percentile, wall clock, synchronous inference including output retrieval, excluding audio loading and compilation. Output comparison uses both logits on all 14 original Windows clips. Runtime defaults for thread pools may affect contention. Latency changes with power and system load.

The CPU and GPU advertise FP32 and INT8. GPU also advertises FP16. The test fixes the model shape at 1 × 64600 and requests FP32. Quantization was deferred because the sample cannot support reliable calibration. The GPU had a lower warm median on this PC. This excludes its lengthy initial setup. Gameplay starts on CPU and switches to verified GPU in Auto mode. No cloud performance is inferred.

## Live gameplay verification

The updated local Waitress server reported GPU.0 after matching CPU logits on calls 1, 5 and 12 three times each within absolute tolerance 0.001 with identical top classes. In a separate two-runtime Lab run before the private voice imports the selected OpenVINO GPU recorded 55.820 ms median and 56.521 ms p95 versus ONNX CPU 102.799 and 110.416 ms. Maximum absolute logit difference over 14 game clips was 0.00000382. This excludes initialization and preprocessing. Times vary substantially under competing workloads.

Auto uses CPU until verification completes. Intel Lab selection applies to subsequent calls until page reload. CPU fallback is automatic on initialization or inference failure. The badge comes from the runtime that returned the result. Docker forces CPU. Run smoke.py against the live local server with DISPATCH_TEST_URL set and EXPECT_DEVICE set to GPU or CPU to check each path.
