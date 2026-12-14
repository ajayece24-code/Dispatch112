# AASIST

[ONNX export](https://huggingface.co/SpeechAntiSpoofingBenchmarks/AASIST/tree/a8efb6cab7018908f7c96857c36aeba11f2ba2a2) of [NAVER CLOVA AASIST](https://github.com/clovaai/aasist), Jung et al., ICASSP 2022. MIT per distributor, see AASIST-LICENSE. ASVspoof 2019 LA checkpoint. SHA-256 of aasist.onnx is 130e536266b7c537f9a13029e1612a9f392fd1cc827783683b6d1c062a3db5e1.

Raw waveform convolution and residual encoding feed spectral and temporal graph attention. Read 16 kHz mono signed 16-bit PCM, divide by 32768, truncate or repeat to 64,600 samples. Compile ONNX directly with OpenVINO FP32. Gameplay uses verified Intel GPU when ready and CPU otherwise. Evaluation uses CPU. Display spoof logit minus bona fide logit. Positive favors spoof. Magnitude has no calibrated confidence interpretation.

A voice classifier cannot establish caller intent, location, urgency or truth. Performance can change with noise, language, codecs and assistive devices. The original 14 clips use offline Windows System.Speech voices reading original fictional dialogue. Calls 3 and 9 add deterministic noise. No cloning or human recordings. Never evaluate against story roles. See EVALUATION.md for a small external sample with substantial source bias. Synthetic game clips can be replaced only by explicit operator import. Keep this exercise separate from real dispatch.
