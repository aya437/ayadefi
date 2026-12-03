# Design

A great museum at night, inside a neuron. Organic pearl-white bone architecture, blue glass, deep darkness, and warm amber light only where there is life. Silent, monumental, tender. Large dark areas and one clear focal point per view. Visual targets: `reference/alive.webp`, `reference/hall.webp`, `reference/forgotten.webp`.

## Colours (`src/kit/tokens.ts`, the only place they are written)
night `#070D18` · deep `#0E1A2D` · glass `#5FA8DC` · pearl `#E6E4DF` · amber `#FFB95A`.
Amber means one thing: a living memory, or something to do. Forgotten = grey-blue and dusty (`forgotten`, `dust`).
Room accents, small doses: branch 1 coral, branch 2 sea, branch 3 violet (`branchAccent`).

## Type
Young Serif for titles, Atkinson Hyperlegible for everything else (hosted with @fontsource).

## 3D materials
- **Pearl** (`pearlMaterial(memory)`): physical material with sheen for a soft subsurface-like edge.
- **Glass** (`glassMaterial(memory)`): Fresnel shader, no real transmission.
- **Brass**, **velvet**, **amber** (emissive, not tone-mapped: blooms).
- Every material takes a `memory` value 0..1 (quantized, shared): colour, roughness, glow. 0 = forgotten.
- Shapes from curves only: lathe, tube, extrude. No raw cubes or spheres as architecture.

## Do
- Museum signage: brass plaques, labels, tickets, rope barriers, benches, glass cases.
- One focal light per view. Fog. Dust. Restrained glow.
- Real buttons over 3D objects (`<Html>` + `<button>`), visible focus.

## Don't
- No gradient text, purple neon, rows of identical cards, emoji icons, glass blur everywhere.
- No full-screen white or red flash, never more than 3 flashes per second, no strobing.
- No fear for its own sake: no gore, no jump scare.

## Hidden joke
One pastry croissant in a glass case somewhere, with a very serious label.
