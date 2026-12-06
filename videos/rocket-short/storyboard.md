# Storyboard · Episode 001 · A rocket doesn't push against air

9:16 · 1080×1920 · 60 fps · 31.37 s · built on `sims/engine` (same engine, sky, flows, cutaway, fly-through, exploded view, relight).

Every time below comes from `sims/rocket-short/timeline.json`, which `make_timeline.py` derives from the ElevenLabs word timings (narration starts at 0.4 s). The original 24 s engine choreography is kept in order and proportion and stretched to the 28.4 s narration; each beat starts on the word that names it.

| Scene | Time (s) | Picture | Narration | Labels |
|---|---|---|---|---|
| A · Hook | 0.00–2.40 | Full engine under the stage skirt, firing above the sunset cloud deck (frame 0 = thumbnail). Card: A ROCKET DOESN'T PUSH AGAINST AIR. | “A rocket doesn't push against the air. So what makes it fly?” | — |
| B · Feed | 2.40–7.40 | Skirt halves slide apart; cyan LOX and orange methane pulse through separate inlet pipes. FEED chip. | “Inside this engine, liquid oxygen and methane…” | LIQUID OXYGEN (oxidizer · −183 °C), METHANE (fuel · −162 °C) |
| C · Spin | 7.40–9.63 | Camera crosses to the turbopumps; rotors visibly spin, preburners glow. SPIN chip. | “…race through powerful turbopumps.” | TURBOPUMPS, PREBURNERS |
| D · Burn + fly-through | 9.63–16.83 | Hot-gas ducts light toward the chamber; camera dives through the injector, chamber and throat, out through the bell. BURN chip. | “They enter the combustion chamber, where they burn and create high-pressure gas. The nozzle accelerates that gas into a high-speed exhaust jet.” | COMBUSTION CHAMBER, INJECTOR, THROAT (Mach 1) |
| E · Blast | 16.83–20.94 | Camera exits into the plume above the clouds; turbulence and shock diamonds at full thrust. BLAST chip. | “Gas rushes backward. The rocket moves forward.” | EXHAUST → THRUST, SHOCK DIAMONDS |
| F · Exploded view | 20.94–25.01 | Throttle down; stable three-quarter view; parts separate vertically for the portrait frame. | “That's how rockets fly—even in the vacuum of space.” | PROPELLANT INLETS, PREBURNERS, TURBOPUMPS, INJECTOR, CHAMBER, NOZZLE |
| G · Assemble + relight | 25.01–31.37 | Parts lock back together; chips light one by one on each spoken word; relight on “Blast.”; skirt closes on the opening view. Card: GAS BACKWARD. ROCKET FORWARD. + tagline. | “Feed. Spin. Burn. Blast.” | — |

Beats: `duration` 31.37, `open` 2.4, `feed` 5.58, `spin` 7.4, `burn` 9.63, `flyIn` 11.61, `flyOut` 16.43, `blast` 16.83, `throttle` 20.94, `explode` 21.54, `assemble` 25.01, `relight` 27.91, `thrust` 17.97, `forward` 19.45, `close` 28.41

Hero moment: the camera leaves the nozzle into the plume on “exhaust jet” (`blast`), then holds on the thrust line.

Layout: hook and closing cards in the upper third, chapter chips and title at 118 px from the top, captions one line at 462 px from the bottom, nothing important in the bottom 400 px (phone UI), labels kept between 300 px and 640 px from the bottom.
