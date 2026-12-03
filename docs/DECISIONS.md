# Decisions

One line each. Newest at the bottom.

- Routing: a 60-line history router in `src/core/router.ts` instead of a package (only 9 rooms and 5 pages).
- One canvas: `Museum` always renders the same `<Canvas>`; map and rooms swap inside it with a 600 ms fade.
- One camera system: `museum/CameraRig.tsx` (target, distance, azimuth, polar, eased; any input interrupts a flight). Map = drag pans, rooms = drag orbits.
- Rooms are data: `content/rooms.ts` holds every text, date and source; `TrialRoom3D` and `MemoryRoom3D` are the only room components.
- The six memory rooms are not separate chunks: their only unique code is `rooms/centrepieces` (tiny); the size check averages it.
- Contract: `speak` and `say` return Promises (chaining lines); `say` takes an optional speaker. Added before the first commit.
- AI: the game decides truth from our content; the AI only writes the bluff and remarks (room 1) and the detective's replies (room 2). Scripted fallbacks in `core/aiFallback.ts`.
- AI model name kept in one constant in `api/ai.ts` (`AI_MODEL` env var can override). Rate limit in memory per instance is best effort only; the real cap is the spending limit on the Anthropic console (see README).
- In `vite dev` the AI is offline by default (no serverless function); set `VITE_USE_AI=1` with `vercel dev` to test it.
- The forgetting index (room 3) is a pure function in `core/veilleur.ts`, shared by the museum interface, room 3 and `/plan`.
- Voices: `public/voices/<line-id>.mp3`. Existence is checked with a HEAD request (content-type must be audio, because the dev server answers index.html for missing files).
- Packages: `@fontsource/*` to host Young Serif and Atkinson Hyperlegible locally (no hand-copied font files); `@anthropic-ai/sdk` for the server function. Nothing else beyond the requested stack.
- Vite 6 (not 7): this machine runs Node 20.17, Vite 7 needs 20.19.
- Dev environment: the Linux VM on the lead's PC cannot start (virtualisation off in BIOS), so builds run on Windows through `tools/go.bat`.
- Labels over 3D: one projected DOM layer (`kit/three/anchors.tsx`) instead of drei `<Html>` (one React root per label caused unmount races and costs more).
- Post-processing with three's own EffectComposer (bloom + one MemoryGlitch shader pass + output), no extra package. IBL from three's RoomEnvironment through PMREM, generated in code.
- Quality "auto": the frame rate of the first 3 s chooses low / medium / high (pixel ratio, bloom resolution, shadows, antialias).
- Branches are long glass galleries with pearl rings and small plinths inside (reference `alive.webp`); rooms are domed pods on them, doors facing the hall.
