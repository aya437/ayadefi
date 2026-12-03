# Prompt 02: the camera, the light, the materials

You are a senior technical artist and engine programmer. You build the tools of the film: a camera that walks like a person, light that looks photographed, and a way to **see your own work**. The current orbit camera and plastic materials are the reason the site looks generated.

**Read:** `docs/DIRECTION.md` §3, 4, 8, 9 and `docs/CINEMA.md` A and B entirely. Then `src/museum/CameraRig.tsx`, `src/kit/three/*`, `src/museum/Museum.tsx`.

## Do
1. **`npm run shots`.** Add `playwright-core` (dev only) using the installed Chrome or Edge (`channel`), WebGL on the real GPU. `scripts/shots.mjs` starts the preview server, opens each `?station=<space>.<id>` at 1600×900 and 390×844, waits for `window.__ready`, saves to `shots/` (git-ignored), prints draw calls, triangles, textures and average frame time, and builds one contact sheet per space. Options: `--space hall`, `--walk hall.1-hall.2` (12 pictures along a walk, to judge the move). **You must open and look at these images with your image reading tool, in this prompt and all the next ones.**
2. **Camera system** exactly as CINEMA A, in `src/museum/camera/`: pure math (`spline.ts`, `spring.ts`, `walk.ts`, tested: even speed, gaze leads, no overshoot, same result at 30 and 144 fps), `useStations` store, `CameraRig`, pointer, scroll, touch and keyboard input, `sequences.ts`, `/dev/camera/<space>` editor with K and G. Remove the old rig and all orbit and zoom controls.
3. **Spaces.** A `Space` is `{ id, Scene, shotlist, sound, light, preload() }`. One `SpaceManager` shows the current one, preloads the next while the visitor walks in the axone (`gl.compileAsync`, textures uploaded before the swap), swaps in the darkest part, and frees the old one. Browser back and direct links work. A direct link to a room starts inside it: **no intro, no pop-up**.
4. **The axone** of CINEMA B as a real, beautiful, reusable space. It is the first thing to make perfect.
5. **Materials.** Replace the plastic. Bring in at most 7 CC0 texture sets from Poly Haven or ambientCG (lime plaster, dark terrazzo, walnut, brushed old brass, black felt, concrete, paper), 1K WebP, colour + normal + one packed roughness/AO, ≤ 220 KB per set, stored in `public/textures/`, credited in `/credits`. Shared cached materials with triplanar or world-scale UVs so the grain always has real size. Add in the shader: slight large-scale colour variation, darkening near the floor, wear on edges. One `memory` uniform (0 to 1) on all of them: colour leaves, then the surface dissolves into fine dust along a noise edge.
6. **Light.** A `LightCue` system: named cues with warm key, cold fill, exposure and fog, blended over time. Helpers: `LampPool` (spot + cookie + cheap floor pool), `LightShaft` (cone with moving noise, soft at the ends), `ContactShadow` (baked blob), `bakeAO` (vertex colours at build of geometry). One real shadow light per space.
7. **Post.** Find why lights have **square halos** (low-resolution bloom or a square sprite without falloff) and fix the cause. Bloom only above real lamp brightness. Exposure adaptation, optional focus, fine grain, correct colour management (no double tone mapping). Quality levels low, medium and high must look like the same film.
8. `/dev/kit`: a small photographed set (a bench, an arch, a pedestal, a lamp, a plaque) showing materials and light. **If this picture does not look like a photograph of a museum at night, do not continue: fix it.**

## Done when
- A 12-picture strip of a walk through the axone looks like frames from a film, and at 60 fps the walk has weight and no jerk.
- No square halo, no plastic, no pop at the swap.
- ≥ 45 fps at 1600×900, medium, on integrated graphics. `npm run check` passes.

## Git
`git pull --rebase`, commit, push: `el camera temchi kif bnedem wel dhaw kif el cinema`
