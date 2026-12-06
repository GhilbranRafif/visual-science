#!/usr/bin/env python3
"""Narration in front of the effects bed, with FFmpeg: the voice starts at the
timeline's lead, the bed sidechain-ducks under it, and the sum is mastered to
-14 LUFS / -2.5 dBTP with a two-pass linear loudnorm.

    python3 sims/rocket-short/mix.py    → out/sims/rocket-short/audio-mix.wav
"""

import json
import os
import subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "..", "out", "sims", "rocket-short")
TL = json.load(open(os.path.join(HERE, "timeline.json")))
BED_DB = -18  # bed sits ~12 dB under the narration before ducking (voice -23.7 LUFS, bed -15.3 LUFS raw)
LUFS = -14.0
TP = -2.5  # headroom for AAC overshoot: the MP4 must stay under -1 dBTP

voice, bed = os.path.join(OUT, "voiceover.mp3"), os.path.join(OUT, "sfx.wav")
pre, mix = os.path.join(OUT, "audio-pre.wav"), os.path.join(OUT, "audio-mix.wav")
ms = int(TL["lead"] * 1000)
graph = (
    f"[1:a]aresample=48000,aformat=channel_layouts=stereo,adelay={ms}|{ms},apad,asplit=2[v][key];"
    f"[0:a]aresample=48000,volume={BED_DB}dB[b];"
    "[b][key]sidechaincompress=threshold=0.02:ratio=5:attack=15:release=450:knee=4[bd];"
    "[bd][v]amix=inputs=2:normalize=0:duration=first[m]"
)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", bed, "-i", voice, "-filter_complex", graph, "-map", "[m]",
                "-t", str(TL["duration"]), "-c:a", "pcm_s24le", pre], check=True)

af = f"loudnorm=I={LUFS}:TP={TP}:LRA=11"
meas = subprocess.run(["ffmpeg", "-hide_banner", "-i", pre, "-af", af + ":print_format=json", "-f", "null", "-"],
                      capture_output=True, text=True).stderr
m = json.loads(meas[meas.rindex("{"):meas.rindex("}") + 1])
af2 = (f"{af}:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
       f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", pre, "-af", af2, "-ar", "48000", "-c:a", "pcm_s16le", mix], check=True)
os.remove(pre)
print(f"→ {os.path.relpath(mix)}  ({TL['duration']} s, voice from {TL['lead']} s)")
