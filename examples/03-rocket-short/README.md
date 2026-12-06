# 03 · A rocket doesn't push against air

31.4 s · 1080×1920 (9:16) · 60 fps · stereo, −14 LUFS · source: [`sims/rocket-short/`](../../sims/rocket-short/) · notes: [`videos/rocket-short/`](../../videos/rocket-short/)

Visual Science, episode 001. The question "how does a rocket fly with no air to push on?" answered with the [`engine`](../../sims/engine/) sim: the same engine, sunset cloud deck, propellant flows, cutaway skirt, fly-through, exploded view and relight, retold with an ElevenLabs narration and laid out for phones.

## Prompt (abridged)

> A ROCKET DOESN'T PUSH AGAINST AIR. SO HOW DOES IT FLY? […] produce a premium, original, scientifically accurate YouTube Short that looks and feels like the actual visual examples shipped with claude-motion. […] Use sims/engine as the working base. […] Modify these elements only where needed: video title, story, narration, timeline, captions, chapter labels, camera framing, portrait composition, watermark. […] Generate the audio before final animation timing. […] Final output: 1080 × 1920, 9:16, 60 FPS.

## What changed from `engine`

| | `engine` | `rocket-short` |
| --- | --- | --- |
| Timing | hand-set beats, 24 s | the same beats, in the same order, each placed on the narration word that names it (`make_timeline.py` reads the ElevenLabs alignment), 31.4 s |
| Framing | 4:5, fov 38 | 9:16, fov 50 (same ~30° horizontal view, so the camera keys keep their framing); exploded parts spread vertically; the fly-through key offsets scale with its length |
| Words | rotating fact captions | one-line captions from the real voice timing; hook card and closing card; labels name fuel and oxidizer |
| Sound | ambient bed | the same bed, plus liquid flow, combustion rumble, pressure riser, exhaust whoosh, shock-diamond pings and separation clunks; narration in front, bed sidechain-ducked, −14 LUFS |

## Pipeline

```bash
ELEVENLABS_API_KEY=… ELEVENLABS_VOICE_ID=… python3 scripts/elevenlabs_tts.py videos/rocket-short/narration.json --timeline sims/rocket-short/captions.json
python3 sims/rocket-short/make_timeline.py
node sims/build.mjs rocket-short
node sims/capture.mjs rocket-short --size 1080x1920 --dpr 1 --stills 0,2.4,3.4,6.5,8.4,10.6,13.6,17.4,19.8,23.8,27.95,30.8 --cols 6 --out out/sims/rocket-short-review.png
python3 sims/rocket-short/sound.py && python3 sims/rocket-short/mix.py
node sims/capture.mjs rocket-short --size 1080x1920 --dpr 1 --fps 60 --music out/sims/rocket-short/audio-mix.wav --music-start 0 --no-sync --lufs -14 --out out/sims/rocket-short/rocket-short.mp4
```

`--dpr 1` matters: the default 4/3 would give a 1440×2560 file. On a machine without a GPU the capture takes about 0.75 s a frame; it can be split with `--from`/`--to` and joined with ffmpeg's concat demuxer.

The physics on screen is checked against NASA Glenn's "Rocket Thrust" page; sources, the claim-by-claim mapping and every number shown are in [`research.md`](../../videos/rocket-short/research.md).
