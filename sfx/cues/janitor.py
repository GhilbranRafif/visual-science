"""Sound design for "Is That Your Dad?" (JanitorsSon). Every time comes from src/janitor/timeline.json.

    python3 -m sfx sfx/cues/janitor.py

A minor for the hook and the grind, resolving to C major on the reveal. The opening
piano line (E-C-B-A, falling) comes back at the end rising and resolved (E-D-C).
"""

import random

from sfx.synth import chime, clap, click, clink, envelope, impact, pad, piano, pop, riser, scratch, whoosh

TIMELINE = "src/janitor/timeline.json"
OUT = "public/janitor.wav"
TARGET_LUFS = -14.0

N = {
    "C2": 65.41, "F2": 87.31, "G2": 98.0, "A2": 110.0, "C3": 130.81, "D3": 146.83, "E3": 164.81,
    "F3": 174.61, "G3": 196.0, "A3": 220.0, "B3": 246.94, "C4": 261.63, "D4": 293.66, "E4": 329.63,
    "F4": 349.23, "G4": 392.0, "A4": 440.0, "B4": 493.88, "C5": 523.25, "D5": 587.33, "E5": 659.25,
    "G5": 783.99,
}
CH = {
    "Am": ["A2", "E3", "A3", "C4"],
    "F": ["F2", "C3", "F3", "A3"],
    "C": ["C3", "G3", "C4", "E4"],
    "G": ["G2", "D3", "G3", "B3"],
    "Cadd9": ["C3", "G3", "C4", "E4", "D5"],
}


def hz(names):
    return [N[x] for x in names]


def score(mix, tl):
    put = mix.put
    H, K, R, Li, G, Le, D, S, Ce = (tl[k] for k in ["hall", "kitchen", "room", "library", "hug", "letter", "draft", "site", "ceremony"])
    dur = tl["duration"]
    wipe = tl["wipe"]

    def note(t, name, gain=0.16, pan=0.0, tau=0.9, d=2.6):
        put(t, piano(N[name], dur=d, tau=tau), gain, pan)

    def arp(t, chord, step=0.16, gain=0.1):
        for i, x in enumerate(CH[chord]):
            note(t + i * step, x, gain * (1.25 if i == 0 else 1), -0.3 + i * 0.2, tau=1.1, d=3)

    # music bed: absent in the hook, so the silence after "...NO." is real silence
    volume = envelope([
        (0, 0), (K["start"] - 0.2, 0), (K["start"] + 1.4, 0.8), (G["start"], 1.0),
        (Ce["riser"], 1.0), (Ce["reveal"] - 0.05, 0.45), (Ce["reveal"] + 0.6, 1.25),
        (Ce["sonLine"], 1.25), (Ce["toJar"] + 0.5, 1.0), (dur - 0.3, 0), (dur, 0),
    ])
    chords = [
        (0, CH["Am"]), (Li["start"], CH["F"]), (G["start"], CH["C"]), (Le["start"], CH["G"]),
        (D["start"], CH["Am"]), (S["start"], CH["F"]), (Ce["start"], CH["G"]), (Ce["reveal"], CH["Cadd9"]),
        (Ce["toJar"], CH["F"]), (Ce["toJar"] + 1.4, CH["C"]),
    ]
    mix.put_stereo(0, *pad(dur, [(t, hz(c)) for t, c in chords], volume=volume, detune=0.8), gain=0.03)

    # hook: lonely falling line, the line lands, then nothing
    put(H["friendLine"] + 0.02, pop(520, 300, dur=0.12), 0.12, -0.3)
    # every hook note is cut at "...NO." so the half second after it is true silence
    cut = H["noLine"]
    note(H["friendLine"] + 0.05, "E5", 0.13, 0.1, tau=1.4, d=cut - H["friendLine"] - 0.05)
    note(H["friendLine"] + 0.75, "C5", 0.11, 0.1, tau=1.2, d=cut - H["friendLine"] - 0.75)
    note(H["turn"] - 0.1, "B4", 0.1, 0.1, tau=0.5, d=cut - H["turn"] + 0.1)
    put(H["noLine"], pop(300, 180, dur=0.14), 0.16, 0.0)
    note(H["waveDrop"], "A2", 0.2, 0.0, tau=2.2, d=4)
    note(H["waveDrop"], "E3", 0.12, 0.0, tau=2.0, d=4)
    note(H["waveDrop"] + 0.02, "A4", 0.11, 0.25, tau=1.8, d=3.5)
    note(H["waveDropEnd"], "C5", 0.08, 0.25, tau=1.2)

    # wipes between rooms: the camera trucks right, so air sweeps right to left
    for k in ["hall", "kitchen", "room", "library", "hug", "letter", "draft", "site"]:
        put(tl[k]["end"] - 0.05, whoosh(wipe + 0.15, 300, 1600, peak=0.55), 0.09, 0.0)

    # kitchen: coins, the boy's realisation
    for i, c in enumerate(K["coins"]):
        put(c, clink(2700 + i * 160), 0.12, -0.05)
        put(c + 0.03, clink(3900 + i * 90, dur=0.25), 0.05, 0.05)
    note(K["coins"][0], "A3", 0.08, -0.2, tau=1.5, d=3)
    note(K["kidHand"], "C4", 0.12, -0.4, tau=1.6, d=3)
    note(K["kidHand"] + 0.35, "E4", 0.1, -0.4, tau=1.6, d=3)

    # bedroom: pin, lamp, book
    put(R["pin"], click(1400), 0.12, 0.3)
    put(R["sit"], click(2200, dur=0.04), 0.1, 0.4)
    put(R["book"], whoosh(0.3, 1800, 3800, peak=0.3), 0.06, 0.3)
    arp(R["sit"], "Am", gain=0.08)

    # montage: one arpeggio per room, rising through the progression
    arp(Li["start"] + 0.1, "F")
    for p in Li["pages"]:
        put(p, whoosh(0.35, 1800, 4200, peak=0.3), 0.07, 0.0)
    scratch_len = Li["end"] - Li["start"] - 0.5
    put(Li["start"] + 0.2, scratch(scratch_len), 0.025, -0.2)

    for i in range(int((G["stop"] - G["run"]) / 0.24)):
        put(G["run"] + i * 0.24, click(220, dur=0.06), 0.1, -0.6 + i * 0.25)
    put(G["lookLine"], pop(700, 1000), 0.12, 0.0)
    arp(G["hug"], "C", gain=0.12)
    put(G["hug"] + 0.05, chime(hz(["C5", "E5", "G5"]), dur=2, tau=0.8), 0.05, 0.2)

    put(Le["open"], whoosh(0.3, 900, 2600, peak=0.4), 0.08, 0.0)
    put(Le["open"] + 0.35, chime(hz(["G4", "B4", "D5"]), dur=2, tau=0.7), 0.08, -0.1)
    arp(Le["open"] + 0.35, "G")
    for i in range(6):
        put(Le["jar"] + 0.25 + i * 0.05, clink(2500 + i * 230, dur=0.3), 0.05, 0.2)

    arp(D["start"] + 0.1, "Am")
    put(D["draw"], scratch(D["end"] - D["draw"] - 0.3), 0.05, 0.1)

    arp(S["start"] + 0.1, "F")
    for i in range(3):
        put(S["rise"] + 0.4 + i * 0.6, click(520, dur=0.09), 0.1, 0.4)

    # ceremony: riser into the cloth drop, one impact, applause, then the answer
    note(Ce["start"] + 0.1, "G3", 0.1, -0.2, tau=1.5, d=3)
    note(Ce["start"] + 0.4, "D4", 0.08, 0.1, tau=1.5, d=3)
    put(Ce["riser"], riser(Ce["reveal"] - Ce["riser"], 200, 3200), 0.14, 0.0)
    put(Ce["pull"], whoosh(0.5, 2000, 400, peak=0.3), 0.12, 0.0)
    put(Ce["reveal"], impact(1.4), 0.3, 0.0)
    put(Ce["reveal"], chime(hz(["C5", "E5", "G5", "D5"]), dur=2.6, tau=1.0), 0.12, 0.0)
    arp(Ce["reveal"] + 0.05, "Cadd9", step=0.12, gain=0.12)
    for _ in range(140):
        tc = Ce["reveal"] + 0.25 + random.random() ** 1.6 * 3.0
        put(tc, clap(), random.uniform(0.02, 0.06) * max(0.2, 1 - (tc - Ce["reveal"]) / 3.4), random.uniform(-0.8, 0.8))
    put(Ce["kidLine"], pop(900, 1300), 0.12, 0.1)
    put(Ce["sonLine"], pop(600, 800), 0.12, -0.3)
    note(Ce["sonLine"] + 0.35, "C3", 0.16, -0.2, tau=2.5, d=4)
    note(Ce["sonLine"] + 0.35, "G3", 0.1, -0.1, tau=2.5, d=4)
    note(Ce["sonLine"] + 0.38, "E4", 0.1, 0.1, tau=2.2, d=4)
    note(Ce["tear"], "E5", 0.1, 0.4, tau=1.6, d=3)
    # the hook's falling line, now rising home: E - D - C
    note(Ce["dadWave"], "E5", 0.13, 0.4, tau=1.4, d=3)
    note(Ce["sonWave"], "D5", 0.12, -0.3, tau=1.4, d=3)
    note(Ce["sonWave"] + 0.55, "C5", 0.14, 0.0, tau=2.4, d=4)
    note(Ce["toJar"] + 0.2, "F2", 0.12, 0.0, tau=2.5, d=4)
    note(Ce["toJar"] + 1.4, "C2", 0.16, 0.0, tau=3.0, d=dur - Ce["toJar"] - 1.4)
    note(Ce["toJar"] + 1.42, "G4", 0.07, 0.2, tau=2.5, d=dur - Ce["toJar"] - 1.42)
    note(Ce["toJar"] + 1.44, "E5", 0.06, -0.2, tau=2.5, d=dur - Ce["toJar"] - 1.44)
