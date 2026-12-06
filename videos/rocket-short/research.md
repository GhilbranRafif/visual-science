# Research notes · Episode 001 · A rocket doesn't push against air

Question: how does a rocket generate thrust with no surrounding air?

## Sources

1. **NASA Glenn Research Center, "Rocket Thrust"** (Beginner's Guide to Aeronautics), https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/rocket-thrust/, read 6 Dec 2026. The primary source for every claim in the script.
   - "In a rocket engine, stored fuel and stored oxidizer are ignited in a combustion chamber. The combustion produces great amounts of exhaust gas at high temperatures and pressure. The hot exhaust is passed through a nozzle which accelerates the flow. Thrust is produced according to Newton's third law of motion."
   - Thrust equation: **F = ṁ·Vₑ + Aₑ·(pₑ − p₀)**, where ṁ is the mass flow rate, Vₑ the exhaust exit velocity, Aₑ the nozzle exit area, pₑ the exit pressure and p₀ the free-stream (ambient) pressure.
   - "Notice that there is no free stream mass times free stream velocity term in the thrust equation because no external air is brought on board. Since the oxidizer is carried onboard the rocket, rockets can generate thrust in a vacuum where there is no other source of oxygen. That's why a rocket will work in space, where there is no surrounding air, and a gas turbine or propeller will not work."
   - "The smallest cross-sectional area of the nozzle is called the throat of the nozzle. The hot exhaust flow is choked at the throat, which means that the Mach number is equal to 1.0 in the throat." The area ratio from throat to exit sets the exit velocity and exit pressure.
2. **NASA Science, "Basics of Space Flight", Chapter 4: Trajectories**, https://science.nasa.gov/learn/basics-of-space-flight/chapter4-1/, read 6 Dec 2026. This chapter covers trajectories (Hohmann transfers, gravity assists), not how an engine makes thrust. The only relevant point: chemical rockets supply nearly all of a spacecraft's propulsive energy, and between burns it coasts in free fall. Nothing on screen depends on it.

## How each line of the script maps to the source

| Narration | Basis |
| --- | --- |
| "A rocket doesn't push against the air." | GRC: no free-stream (outside air) term in the thrust equation; rockets work where there is no surrounding air. |
| "liquid oxygen and methane race through powerful turbopumps" | GRC: stored fuel and stored oxidizer. On screen, liquid oxygen is labelled **oxidizer** and methane **fuel**. Turbopumps are the engine's design (see the model below), not a claim about all rockets. |
| "They enter the combustion chamber, where they burn and create high-pressure gas." | GRC: ignited in a combustion chamber, exhaust gas at high temperature and pressure. |
| "The nozzle accelerates that gas into a high-speed exhaust jet." | GRC: the nozzle accelerates the flow; Mach 1 at the throat (the THROAT label). |
| "Gas rushes backward. The rocket moves forward." | GRC: Newton's third law; thrust comes from the ṁ·Vₑ momentum term. |
| "That's how rockets fly, even in the vacuum of space." | GRC: rockets generate thrust in a vacuum because the oxidizer is carried onboard. In a vacuum p₀ = 0, so the pressure term adds to thrust rather than taking away from it. |

## The model on screen

A simplified illustration of a methane/liquid-oxygen **full-flow staged-combustion** engine, the same generic engine as `sims/engine`: two turbopumps, each driven by its own preburner (one oxidizer-rich, one fuel-rich); all the propellant passes through them; the two hot gas streams meet at the injector; methane cools the chamber and nozzle walls before burning. It is not a specific engine and has no names or logos. Other rockets use other cycles (gas-generator, expander, pressure-fed) and other propellants (solid motors, hydrogen, kerosene); the video does not claim that every rocket works this way, only that every rocket makes thrust by throwing mass backward.

## Numbers on screen and their status

| Figure | Where | Basis |
| --- | --- | --- |
| Liquid oxygen −183 °C | LIQUID OXYGEN label | Normal boiling point of oxygen, 90.2 K ≈ −183 °C (standard physical property). |
| Methane −162 °C | METHANE label | Normal boiling point of methane, 111.7 K ≈ −161.5 °C, rounded (standard physical property). |
| Mach 1 at the throat | THROAT label | NASA GRC, quoted above. |

No other measurement is shown. The original `sims/engine` captions quote chamber pressure (~300 bar), temperature (~3,500 K) and exhaust speed (>3 km/s); this episode leaves those out because the sources above don't give them and the story doesn't need them.

## Wording rules followed

- Never say a rocket pushes on the air or needs air; never call methane an oxidizer or oxygen a fuel.
- "High-pressure gas" and "high-speed exhaust" are qualitative, as in the source.
- Shock diamonds are labelled as the jet over-expanding and recompressing: a visual feature of the plume, not part of how thrust is made.
