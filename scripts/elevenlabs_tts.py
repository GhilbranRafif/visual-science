#!/usr/bin/env python3
"""Voiceover + caption timing from ElevenLabs text-to-speech with timestamps.

No speech recognition: the timing comes from the TTS response itself
(alignment.characters / character_start_times_seconds / character_end_times_seconds).
If the response has no alignment, timing is estimated from the known script
and the real audio duration, so production never blocks on it.

    ELEVENLABS_API_KEY=... [ELEVENLABS_VOICE_ID=...] \
    python3 scripts/elevenlabs_tts.py sims/blackhole/narration.json [--force]

Writes, for narration in sims/<name>/:
    out/sims/<name>/voiceover.mp3     the decoded audio
    out/sims/<name>/alignment.json    words and phrases, seconds from the start of the audio
    sims/<name>/timeline.json         the same, shifted to video time, plus one beat per line
"""

import argparse
import base64
import difflib
import hashlib
import json
import os
import re
import subprocess
import sys
import urllib.error
import urllib.request

API = "https://api.elevenlabs.io/v1/text-to-speech/{voice}/with-timestamps?output_format=mp3_44100_128"
DEFAULT_VOICE = "JBFqnCBsd6RMkjVDRZzb"  # ElevenLabs premade "George": warm, calm narrator
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
MAX_CHUNK_WORDS = 8
WEAK = {"a", "an", "the", "of", "to", "in", "on", "at", "and", "or", "so", "but", "from", "with", "into", "through", "for", "by", "its", "it's"}


def tts(text, voice, model, settings=None):
    key = os.environ.get("ELEVENLABS_API_KEY")
    if not key:
        sys.exit("ELEVENLABS_API_KEY is not set")
    body = json.dumps({
        "text": text,
        "model_id": model,
        "voice_settings": settings or {"stability": 0.55, "similarity_boost": 0.75, "style": 0.15, "use_speaker_boost": True},
    }).encode()
    req = urllib.request.Request(API.format(voice=voice), data=body, method="POST", headers={
        "xi-api-key": key, "Content-Type": "application/json", "Accept": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        sys.exit(f"ElevenLabs {e.code}: {e.read().decode(errors='replace')[:500]}")


def duration(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
                         capture_output=True, text=True, check=True).stdout
    return float(out.strip())


def char_times(text, al):
    """Start/end time for every character of `text`, mapped through the alignment's characters."""
    chars = al["characters"]
    st, en = al["character_start_times_seconds"], al["character_end_times_seconds"]
    got = "".join(chars)
    if got == text:
        return list(zip(st, en))
    # the service may normalise whitespace or punctuation: map index by index
    times = [None] * len(text)
    for a, b, n in difflib.SequenceMatcher(None, text, got, autojunk=False).get_matching_blocks():
        for k in range(n):
            times[a + k] = (st[b + k], en[b + k])
    last = (0.0, 0.0)
    for i, v in enumerate(times):
        times[i] = v or (last[1], last[1])
        last = times[i]
    return times


def estimated_times(text, dur):
    """No alignment: spread the audio over the characters, with longer weights at punctuation."""
    w = [3.0 if c in ".!?" else 1.6 if c in ",;:" else 1.0 for c in text]
    k = dur / sum(w)
    out, t = [], 0.0
    for x in w:
        out.append((t, t + x * k))
        t += x * k
    return out


def words_of(text, times, base=0):
    return [{"text": m.group(), "start": round(times[base + m.start()][0], 3), "end": round(times[base + m.end() - 1][1], 3)}
            for m in re.finditer(r"\S+", text)]


def chunks(words, max_chars=None):
    """Readable caption chunks: split at punctuation, at most MAX_CHUNK_WORDS words, no orphans.

    With max_chars, lines are filled greedily up to that many characters instead
    (one-line captions for narrow formats); trailing weak words move to the next line.
    """
    out, cur = [], []
    for i, w in enumerate(words):
        rest = len(words) - i - 1
        if max_chars and cur and len(" ".join(x["text"] for x in cur + [w])) > max_chars:
            carry = []
            while len(cur) > 1 and cur[-1]["text"].lower() in WEAK:
                carry.insert(0, cur.pop())
            out.append(cur)
            cur = carry
        cur.append(w)
        if w["text"][-1] in ",.;:!?" and len(cur) >= 3 and rest >= 3:
            out.append(cur)
            cur = []
        elif not max_chars and len(cur) >= MAX_CHUNK_WORDS and rest >= 2 and w["text"].lower() not in WEAK:
            out.append(cur)
            cur = []
    if cur:
        out.append(cur)
    return [{"text": " ".join(w["text"] for w in c), "start": c[0]["start"], "end": c[-1]["end"], "words": c} for c in out]


def shift(x, dt):
    if isinstance(x, list):
        return [shift(v, dt) for v in x]
    if isinstance(x, dict):
        return {k: round(v + dt, 3) if k in ("start", "end") else shift(v, dt) for k, v in x.items()}
    return x


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("narration")
    ap.add_argument("--force", action="store_true", help="call the API even if the audio is up to date")
    ap.add_argument("--timeline", help="where to write the video-time timeline (default: timeline.json next to the narration)")
    a = ap.parse_args()
    nar_path = os.path.abspath(a.narration)
    nar = json.load(open(nar_path))
    name = os.path.basename(os.path.dirname(nar_path))
    out_dir = os.path.join(ROOT, "out", "sims", name)
    os.makedirs(out_dir, exist_ok=True)
    mp3, raw_path = os.path.join(out_dir, "voiceover.mp3"), os.path.join(out_dir, "elevenlabs-alignment.json")

    voice = os.environ.get("ELEVENLABS_VOICE_ID") or DEFAULT_VOICE
    model = nar.get("model_id", "eleven_multilingual_v2")
    lines = nar["lines"]
    text = " ".join(l["text"].strip() for l in lines)
    vs = f"|{json.dumps(nar['voice_settings'])}" if nar.get("voice_settings") else ""
    digest = hashlib.sha256(f"{voice}|{model}|{text}{vs}".encode()).hexdigest()[:16]

    cached = os.path.exists(mp3) and os.path.exists(raw_path) and json.load(open(raw_path)).get("digest") == digest
    if cached and not a.force:
        raw = json.load(open(raw_path))
        print(f"voiceover up to date ({digest}), not calling the API")
    else:
        print(f"ElevenLabs TTS: voice {voice}, model {model}, {len(text)} chars")
        res = tts(text, voice, model, nar.get("voice_settings"))
        if not res.get("audio_base64"):
            sys.exit("ElevenLabs response has no audio_base64")
        with open(mp3, "wb") as f:
            f.write(base64.b64decode(res["audio_base64"]))
        raw = {"digest": digest, "voice_id": voice, "model_id": model, "text": text,
               "alignment": res.get("alignment"), "normalized_alignment": res.get("normalized_alignment")}
        json.dump(raw, open(raw_path, "w"))

    dur = duration(mp3)
    al = raw.get("alignment")
    ok = bool(al and al.get("characters") and al.get("character_start_times_seconds") and al.get("character_end_times_seconds"))
    times = char_times(text, al) if ok else estimated_times(text, dur)
    source = "elevenlabs" if ok else "estimated"
    if not ok:
        print("warning: no alignment in the response; using script + audio duration for approximate timing")

    phrases, words, pos = [], [], 0
    for l in lines:
        t = l["text"].strip()
        ws = words_of(t, times, pos)
        pos += len(t) + 1
        words += ws
        phrases.append({"id": l["id"], "text": t, "start": ws[0]["start"], "end": ws[-1]["end"], "chunks": chunks(ws, nar.get("max_caption_chars"))})

    alignment = {"source": source, "voice_id": voice, "model_id": model, "audio": os.path.relpath(mp3, ROOT),
                 "audio_duration": round(dur, 3), "words": words, "phrases": phrases}
    json.dump(alignment, open(os.path.join(out_dir, "alignment.json"), "w"), indent=1)

    lead, tail = nar.get("lead", 0.8), nar.get("tail", 2.0)
    tl = {"_": f"generated by scripts/elevenlabs_tts.py from narration.json ({source} timing); do not edit",
          "duration": round(lead + dur + tail, 2), "lead": lead, "audio_duration": round(dur, 3), "source": source,
          "title": nar.get("title", name.upper()),
          "beats": {p["id"]: round(p["start"] + lead, 3) for p in phrases},
          "phrases": shift(phrases, lead)}
    json.dump(tl, open(a.timeline or os.path.join(os.path.dirname(nar_path), "timeline.json"), "w"), indent=1)

    print(f"→ {os.path.relpath(mp3, ROOT)}  {dur:.2f} s")
    print(f"→ {os.path.relpath(os.path.join(out_dir, 'alignment.json'), ROOT)}  {len(words)} words, {len(phrases)} phrases ({source})")
    for p in phrases:
        print(f"  {p['start']:6.2f}–{p['end']:6.2f}  {p['id']:8s} {p['text']}")


if __name__ == "__main__":
    main()
