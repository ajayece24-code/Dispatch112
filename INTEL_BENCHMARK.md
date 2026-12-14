# Local Intel measurements

Windows, Intel Core i5-12450H, Python 3.14.7, OpenVINO 2026.5.1, ONNX Runtime 1.32.0. OpenVINO enumerated CPU and GPU. Only CPU execution was tested and enabled.

Run the Intel Lab or test_api.py. In the recorded API test on 14 December 2026, each runtime warmed up once on call 01 then ran 20 sequential passes. Median wall time in milliseconds excludes compilation, file loading and preprocessing.

| CPU runtime | Median ms | Spoof and bona fide logits |
| --- | ---: | --- |
| ONNX Runtime | 99.700 | 6.256324, -6.792538 |
| OpenVINO | 104.124 | 6.256326, -6.792539 |

OpenVINO took about 4.4% longer in this run. Earlier medians were 107.292 ms for ONNX Runtime and 117.691 ms for OpenVINO. No acceleration claim. Load, voices and system settings may change measurements. The game displays individual inference and audio preparation times separately. The benchmark checks output agreement on one input only.
