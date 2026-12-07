# 02 · Is That Your Dad?

42 s · 1080×1920 · 60 fps · stereo, −14 LUFS · source: [`src/janitor/`](../../src/janitor/) · sound: [`sfx/cues/janitor.py`](../../sfx/cues/janitor.py)

A wordless stick-figure story for Shorts. A boy pretends not to know his dad, the school janitor. That night he sees his dad saving coins in a jar labelled "FOR HIS SCHOOL". He studies his way into architecture, and years later unveils the "JOSEPH MILLER SCHOOL". A child asks him "Is that your dad?" and this time he says yes.

## Prompt

The agent first broke down a reference Short ("The Best Revenge Is Success", a 2D stick-figure piece) with [rea-video](https://github.com/JuneYaooo/rea-video), then:

> yes i want you to make 1 video like that, but make sure the hook is really make people attach to it. bring me some idea first

It pitched five original stories. The user picked one:

> i pick number 1 dont give watermark

> go

## Process

- Five pitches written around hook rules: start mid-humiliation at 0.0 s, a cruel line on screen by 1 s, an object that comes back at the end, and an open question.
- Storyboard approved, then every beat written into `src/janitor/timeline.json` before any component code.
- Everything is built in code, with no image or video models:
  - a jointed stick-figure rig (`Stick.tsx`) with walk and run cycles;
  - rooms drawn in SVG (`set.tsx`);
  - a sideways camera move through a dark wall between rooms, with motion blur from the actual camera speed.
- Hook details:
  - frame 0 already shows "EW. IS THAT YOUR DAD?" (the thumbnail);
  - "…NO." lands at 1.85 s and is followed by about 0.6 s of true silence;
  - the dad's waving hand drops slowly while the camera pushes in on him.
- Sound is procedural, with two generators added to `sfx/synth.py`: `piano` and `clink`. The opening piano line falls (E–C–B–A), and the same notes come back at the end resolving upward (E–D–C) as father and son wave.
- Reviewed on contact sheets. Fixes from that review:
  - the jar label was mirrored when held by a figure facing left;
  - the dad's waving arm crossed his head;
  - the letter didn't stay on screen long enough to read;
  - the final jar sat on the son's chest, so now he walks off to his dad and leaves it alone on the podium;
  - the hook's piano rang through the silent beat.

```bash
npm run janitor:build      # sound + render + mux → out/janitor.mp4
```
