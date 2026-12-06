#!/usr/bin/env python3
"""Soundtrack for the black hole explainer: generated bed + the ElevenLabs voiceover.

Everything is placed from timeline.json (written by scripts/elevenlabs_tts.py):
a sub drone that never stops, space wind that brightens as the camera closes
in, a swell that lands on the lensing reveal, a high shimmer for the photon
ring, clock ticks that slow down on "time itself runs slow", and a low resolve
on the last line. The bed ducks under the voice; the mix is mastered to -14 LUFS.

    python3 sims/blackhole/sound.py      → out/sims/blackhole/mix.wav (+ bed.wav)
"""

import json
import math
import os
import random
import subprocess
import sys
import wave

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, ROOT)
from sfx.dsp import SR, biquad, hp, reverb, svf  # noqa: E402

TL = json.load(open(os.path.join(HERE, "timeline.json")))
B = TL["beats"]
DUR = TL["duration"]
N = int(DUR * SR)
OUT = os.path.join(ROOT, "out", "sims", "blackhole")
VOICE = os.path.join(OUT, "voiceover.mp3")
TARGET_LUFS = -14.0


def smooth(x):
    x = 0.0 if x < 0 else 1.0 if x > 1 else x
    return x * x * (3 - 2 * x)


def env(fn):
    out = [0.0] * N
    for s in range(0, N, 64):
        v = fn(s / SR)
        out[s:s + 64] = [v] * min(64, N - s)
    return out


def mul(a, b):
    return [x * y for x, y in zip(a, b)]


def norm(x, peak=1.0):
    m = max(1e-9, max(abs(v) for v in x))
    return [v * peak / m for v in x]


def white(seed):
    r = random.Random(seed).random
    return [2.0 * r() - 1.0 for _ in range(N)]


L = [0.0] * N
R = [0.0] * N


def add(sig, gain=1.0, pan=0.0):
    l, r = sig if isinstance(sig, tuple) else (sig, sig)
    gl, gr = gain * math.sqrt(0.5 * (1 - pan)), gain * math.sqrt(0.5 * (1 + pan))
    for i in range(N):
        L[i] += l[i] * gl
        R[i] += r[i] * gr


def tone(freqs, phase=0.0):
    return [sum(a * math.sin(2 * math.pi * f * i / SR + phase * k) for k, (f, a) in enumerate(freqs)) for i in range(N)]


# closeness of the camera, 0 wide .. 1 closest (follows the camera keys in main.js)
def near(t):
    return smooth((t - B["disk"]) / 3) * 0.4 + smooth((t - B["horizon"]) / 4) * 0.6 - smooth((t - B["close"] - 0.2) / 2.8)


hero = B["lens"] + 1.4  # the far side of the disk arcs over the top

# 1. sub drone in D: D1 + A1 with a slow beat, swells into the reveal
drone = tone([(36.7, 1.0), (55.0, 0.45), (36.95, 0.6)])
add(mul(drone, env(lambda t: 0.75 + 0.25 * near(t) + 0.35 * math.exp(-((t - hero) / 1.6) ** 2))), 0.16)

# 2. space wind, darker wide, brighter close
for k, pan in ((1, -0.6), (2, 0.6)):
    add(mul(norm(svf(white(10 + k), lambda s: 260 + 900 * near(s / SR), 0.8)), env(lambda t: 0.5 + 0.5 * near(t))), 0.07, pan)

# 3. pad: D minor 9, fades in after the first line, opens for the reveal
pad = tone([(146.8, 0.5), (220.0, 0.35), (174.6, 0.3), (329.6, 0.18)], 0.7)
pad = svf(pad, lambda s: 500 + 1800 * math.exp(-((s / SR - hero) / 2.2) ** 2), 0.7)
add(mul(norm(pad), env(lambda t: smooth((t - B["edge"]) / 3) * (1 - 0.6 * smooth((t - B["close"] - 3) / 2)))), 0.05)

# 4. reveal swell: noise riser into the hero moment, then a soft low hit
add(mul(norm(svf(white(30), lambda s: 200 + 2600 * smooth((s / SR - hero + 2.2) / 2.2), 1.6, "bp")),
        env(lambda t: smooth((t - hero + 2.2) / 2.2) if t < hero else math.exp(-(t - hero) / 0.25))), 0.1)
hit = [0.0] * N
s0, ph = int(hero * SR), 0.0
for i in range(int(2.2 * SR)):
    if s0 + i >= N:
        break
    k = i / SR
    ph += 2 * math.pi * (62 - 26 * min(1, k / 1.2)) / SR
    hit[s0 + i] = math.sin(ph) * math.exp(-k * 2.2)
add(hit, 0.32)

# 5. photon ring shimmer: high partials, slowly beating, panned wide
shim = tone([(1174.7, 0.5), (1760.0, 0.3), (1178.0, 0.4), (2349.3, 0.12)], 1.3)
add(mul(shim, env(lambda t: smooth((t - B["horizon"] - 0.4) / 1.5) * (1 - smooth((t - B["close"]) / 1.5)) * 0.5)), 0.035, 0.3)

# 6. clock ticks that slow down: interval stretches from 0.5 s to ~1.2 s ("time runs slow")
ticks = [0.0] * N
t, iv, n = B["time"] - 1.0, 0.5, 0
rr = random.Random(5)
while t < B["close"] + 0.6:
    s0 = int(t * SR)
    f = 2400 if n % 2 == 0 else 1800
    for i in range(int(0.05 * SR)):
        if 0 <= s0 + i < N:
            ticks[s0 + i] += math.sin(2 * math.pi * f * i / SR) * math.exp(-i / (0.006 * SR)) * (0.8 + 0.2 * rr.random())
    n += 1
    iv = 0.5 + 0.7 * smooth((t - B["time"]) / 2.4)
    t += iv
ticks = biquad(ticks, hp(900))
tw_l, tw_r = reverb(ticks, 0.6, 0.4)
tick_env = env(lambda t: 1 - smooth((t - B["close"]) / 0.8))
add((mul([a + 0.5 * b for a, b in zip(ticks, tw_l)], tick_env), mul([a + 0.5 * b for a, b in zip(ticks, tw_r)], tick_env)), 0.09, -0.2)

# 7. last line: low D resolve
res = tone([(73.4, 1.0), (110.0, 0.4), (146.8, 0.25)])
add(mul(res, env(lambda t: smooth((t - B["close"]) / 0.6) * math.exp(-max(0.0, t - B["close"] - 0.6) / 2.4))), 0.12)

# room
wet_l, wet_r = reverb([a + b for a, b in zip(L, R)], 0.8, 0.5)
L = [a + 0.12 * b for a, b in zip(L, wet_l)]
R = [a + 0.12 * b for a, b in zip(R, wet_r)]


def write(path, l, r):
    frames = bytearray()
    for a, b in zip(l, r):
        for v in (a, b):
            frames += int(max(-1.0, min(1.0, v)) * 32767).to_bytes(2, "little", signed=True)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(bytes(frames))


def read_voice():
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", VOICE, "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    v = [int.from_bytes(raw[i:i + 2], "little", signed=True) / 32768 for i in range(0, len(raw), 2)]
    out = [0.0] * N
    s0 = int(TL["lead"] * SR)
    for i, x in enumerate(v):
        if s0 + i < N:
            out[s0 + i] = x
    return out


os.makedirs(OUT, exist_ok=True)
pk = max(max(abs(v) for v in L), max(abs(v) for v in R))
L = [v / pk * 0.2 for v in L]
R = [v / pk * 0.2 for v in R]
write(os.path.join(OUT, "bed.wav"), L, R)

# duck the bed under the voice: follower with 10 ms attack, 350 ms release, -8 dB at full voice
voice = norm(read_voice(), 0.9)
duck, e = [0.0] * N, 0.0
att, rel = math.exp(-1 / (0.01 * SR)), math.exp(-1 / (0.35 * SR))
for i, x in enumerate(voice):
    a = abs(x)
    e = att * e + (1 - att) * a if a > e else rel * e + (1 - rel) * a
    duck[i] = 1 - 0.6 * min(1.0, e * 6)
mix_l = [b * d + v for b, d, v in zip(L, duck, voice)]
mix_r = [b * d + v for b, d, v in zip(R, duck, voice)]
pre = os.path.join(OUT, "mix-pre.wav")
write(pre, [v * 0.5 for v in mix_l], [v * 0.5 for v in mix_r])

# master: two-pass loudnorm (linear) to -14 LUFS, true peak -1.5 dBTP
mix = os.path.join(OUT, "mix.wav")
af = f"loudnorm=I={TARGET_LUFS}:TP=-1.5:LRA=11"
meas = subprocess.run(["ffmpeg", "-hide_banner", "-i", pre, "-af", af + ":print_format=json", "-f", "null", "-"],
                      capture_output=True, text=True).stderr
m = json.loads(meas[meas.rindex("{"):meas.rindex("}") + 1])
af2 = (f"{af}:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
       f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", pre, "-af", af2, "-ar", str(SR), mix], check=True)
os.remove(pre)
print(f"→ {os.path.relpath(mix, ROOT)}  ({DUR} s, voice at {TL['lead']} s)")
