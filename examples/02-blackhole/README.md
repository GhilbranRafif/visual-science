# 02 · Black hole

29 s · 1080×1350 · 60 fps · stereo, −14 LUFS · source: [`sims/blackhole/`](../../sims/blackhole/)

A narrated explainer of a Schwarzschild black hole. One fragment shader ray-traces it: every ray is bent step by step, so the far side of the accretion disk shows up wrapped over and under the shadow, with a photon ring at its edge and the approaching side Doppler-brightened. Seven narration lines, each a beat: the edge, the disk, lensing (the hero moment), the event horizon and shadow, time dilation, and a pull back to the opening shot.

## Prompt

> Remove the Whisper dependency entirely from this project. […] We are using ElevenLabs for voice generation and subtitle synchronization. […] Use the official ElevenLabs Text-to-Speech API with timestamps […] Use the existing black hole narration and generate the English voiceover. […] Convert character-level alignment into readable word-level and phrase-level captions. […] Continue with the existing Three.js animation, sound design, review loop, and final MP4 rendering.

No black hole narration or sim was in the repo, so the agent wrote both: [`narration.json`](../../sims/blackhole/narration.json) is the only file to edit for a different script.

## Pipeline

| Step | Command |
| --- | --- |
| Voice + timing (ElevenLabs `/with-timestamps`, no speech recognition) | `ELEVENLABS_API_KEY=… python3 scripts/elevenlabs_tts.py sims/blackhole/narration.json` |
| Sim build | `node sims/build.mjs blackhole` |
| Review sheet | `node sims/capture.mjs blackhole --stills 0,3.6,9,13.4,16.6,19.4,23,27 --cols 4 --out out/sims/blackhole-review.png` |
| Bed + voice mix, ducked, −14 LUFS | `python3 sims/blackhole/sound.py` |
| Picture | `node sims/capture.mjs blackhole --out out/sims/blackhole/silent.mp4` |
| Mux | `ffmpeg -i out/sims/blackhole/silent.mp4 -i out/sims/blackhole/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart -shortest out/sims/blackhole/blackhole.mp4` |

`elevenlabs_tts.py` writes `out/sims/blackhole/voiceover.mp3`, `out/sims/blackhole/alignment.json` (words and phrases, in seconds from the start of the audio) and `sims/blackhole/timeline.json` (the same in video time, one beat per line). The camera, labels, captions and every sound cue read their times from that file. If a response comes back without alignment, timing is estimated from the script and the real audio duration instead of blocking.

The voice defaults to the ElevenLabs premade voice "George"; set `ELEVENLABS_VOICE_ID` to use another. The audio is cached by text and voice, so re-runs don't call the API.

## Physics on screen

Units are Schwarzschild radii (rₛ). The disk runs from the innermost stable orbit (3 rₛ) outwards; the photon sphere is at 1.5 rₛ; the shadow's radius is √27/2 ≈ 2.6 rₛ; a static clock at 1.2 rₛ runs at √(1 − 1/1.2) ≈ 0.41× the rate of a distant one. Disk colours and brightness are stylised: a temperature ramp ∝ r^−¾ with Doppler and gravitational shift, not a radiative-transfer model.
