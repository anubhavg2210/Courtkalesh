import base64
import io
import json
import os
import sys
import wave

import numpy as np
from piper_tts import PiperVoice, SynthesisConfig


def pitch_and_normalize_wav(wav_bytes: bytes, pitch_factor: float) -> bytes:
    with wave.open(io.BytesIO(wav_bytes), "rb") as wf:
        n_channels = wf.getnchannels()
        sampwidth = wf.getsampwidth()
        framerate = wf.getframerate()
        raw = wf.readframes(wf.getnframes())

    if sampwidth != 2 or n_channels != 1 or not raw:
        return wav_bytes

    samples = np.frombuffer(raw, dtype=np.int16).astype(np.float32)
    if samples.size < 4:
        return wav_bytes

    if abs(pitch_factor - 1.0) >= 0.005:
        out_len = max(4, int(round(samples.size / pitch_factor)))
        x_old = np.arange(samples.size, dtype=np.float32)
        x_new = np.linspace(0.0, float(samples.size - 1), out_len, dtype=np.float32)
        samples = np.interp(x_new, x_old, samples)

    peak = float(np.max(np.abs(samples)))
    if peak > 30000.0:
        samples = samples * (29500.0 / peak)
    elif abs(pitch_factor - 1.0) < 0.005:
        return wav_bytes

    pcm = np.clip(np.round(samples), -32768, 32767).astype(np.int16)
    out = io.BytesIO()
    with wave.open(out, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(framerate)
        wf.writeframes(pcm.tobytes())
    return out.getvalue()


def main() -> None:
    voices_dir = sys.argv[1] if len(sys.argv) > 1 else os.getcwd()
    model_files = {
        "pratham": os.path.join(voices_dir, "hi_IN-pratham-medium.onnx"),
        "rohan": os.path.join(voices_dir, "hi_IN-rohan-medium.onnx"),
    }
    loaded: dict[str, PiperVoice] = {}

    def get_voice(name: str) -> PiperVoice:
        key = name if name in model_files else "pratham"
        if key not in loaded:
            path = model_files[key]
            if not os.path.exists(path):
                path = model_files["pratham"]
            voice = PiperVoice.load(path)
            # Run a tiny warmup pass once so subsequent requests stay snappy
            warm_buf = io.BytesIO()
            with wave.open(warm_buf, "wb") as wf:
                voice.synthesize_wav("नमस्ते।", wf)
            loaded[key] = voice
        return loaded[key]

    sys.stdout.write(json.dumps({"ready": True}) + "\n")
    sys.stdout.flush()

    for line in sys.stdin:
        raw = line.strip()
        if not raw:
            continue
        req_id = None
        try:
            req = json.loads(raw)
            req_id = req.get("id")
            text = str(req.get("text", "")).strip()
            voice_key = str(req.get("voice", "pratham"))
            length_scale = float(req.get("lengthScale", 1.0))
            noise_scale = float(req.get("noiseScale", 0.667))
            noise_w_scale = float(req.get("noiseWScale", 0.8))
            pitch_factor = float(req.get("pitchFactor", 1.0))

            if not text:
                raise ValueError("Empty text")

            voice = get_voice(voice_key)
            # Compensate length_scale by pitch_factor so pitch-resampling preserves cadence
            compensated_len = max(0.65, min(1.45, length_scale * pitch_factor))
            cfg = SynthesisConfig(
                length_scale=compensated_len,
                noise_scale=noise_scale,
                noise_w_scale=noise_w_scale,
                normalize_audio=True,
                sentence_silence=0.06,
            )

            buf = io.BytesIO()
            with wave.open(buf, "wb") as wf:
                voice.synthesize_wav(text, wf, syn_config=cfg)

            final_wav = pitch_and_normalize_wav(buf.getvalue(), pitch_factor)
            resp = {
                "id": req_id,
                "ok": True,
                "audioBase64": base64.b64encode(final_wav).decode("ascii"),
                "mimeType": "audio/wav",
            }
        except Exception as exc:
            resp = {"id": req_id, "ok": False, "error": str(exc)}

        sys.stdout.write(json.dumps(resp) + "\n")
        sys.stdout.flush()


if __name__ == "__main__":
    main()
