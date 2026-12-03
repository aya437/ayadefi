# Prompt 03: the first frame, the video handoff, the entrance

> **Brain decision (overrides this prompt where they differ):** the visitor is inside a human brain dressed as a museum. Read the top note and §2b, §4b, §7b of `docs/DIRECTION.md`. The dome is the **cell body** and its ribs are **dendrite roots** (use `src/kit/three/nerve` growth and living material above 3.5 m); the causeway is an **axon**: its low lanterns are rings and the signal jumps from lantern to lantern towards the door; the door is a **synapse** (`Synapse`); the water is spinal fluid.

You are the art director of the first ten seconds. The judges decide here. The **last frame of the intro video is the first frame of the live site**: nobody must see where the film ends and the world begins.

**Read:** `docs/DIRECTION.md` §1, 4, 5 and `docs/CINEMA.md` C. Look closely at `reference/images/alive.webp` (the ambition). Then `src/museum/MapScene.tsx` and `Intro.tsx`, both replaced here.

## Do
1. **The exterior**, from the plan in CINEMA C. Replace the birdcage, the pipes and the empty black.
   - The dome is a *building*: thick plaster ribs, thin, stained glass between them with a faint warm interior behind, cornice, drum with blind arches, wet stone base, human-size door. Detail at three sizes: silhouette, structure, hand.
   - Still black water: planar reflection at half resolution (a mirrored, blurred fake on low quality), tiny long ripples, fog touching it. The water is what makes it expensive: spend time there.
   - Depth: three layers of fog, far dendrites with a few small lights, a hint of something vast in the dark behind, like the inside of a skull or the bottom of an ocean.
   - The moon: thin crescent facing the camera with a soft earthshine disc, in the slit of the dome.
   - One person with a lantern on the causeway, seen from behind, long coat, correct proportions, small enough that simple geometry is perfect.
2. **Compose EXT-1 until it could be a film poster.** Use `npm run shots` and redo it. Compare side by side with `alive.webp`.
3. **`/?capture=first-frame`**: EXT-1 frozen (time 0, no grain, no interface, no noise), 1920×1080. `npm run premiere-image` writes `public/video/premiere-image.png` and a 4K version.
4. **Exact handoff.** The video is shown with `object-fit: cover`. Make the live camera crop the same way: composed at 16:9 with vertical fov v0; for a wider window use `tan(v/2) = tan(v0/2) × (16/9) / aspect`, for a narrower one keep v0. Test at 16:9, 16:10, 21:9, 4:3 and 390×844: the still image and the live canvas must overlap within 2 px and look the same colour.
   - Order: the live scene is loaded, compiled and frozen at EXT-1 **under** the video before it ends. Last frame → `premiere-image` crossfade 200 ms → live canvas crossfade 700 ms → 1.5 s still → the water wakes, the lantern moves, the walk starts.
   - If the scene is not ready, the still image holds; nothing else appears.
   - `npm run video -- <file>`: uses ffmpeg to make the final `public/video/intro.mp4`: 1920×1080, H.264, yuv420p, bt709, 30 fps, fast start, ≤ 8 MB, and **dissolves its last 15 frames into `premiere-image.png`**, so even an imperfect video lands exactly. Also writes a poster.
   - Put the recipe for the person making the video in `docs/VIDEO.md`: use `premiere-image.png` as the **end frame** of the last shot, camera slowing down to a stop, no text or logo in the last 2 seconds, sound ends on water and one far bell.
5. **Without a video** (for now): a real-time prologue of 20 s made with the same scene. Black. A text field, 2026, a cursor; a sentence types itself: « raconte-moi quelque chose que je ne sais pas ». Enter. The letters come apart and become the far lights over the water, the camera sinks from above through the fog and settles on EXT-1. No SVG line, no spark.
6. **The opening screen.** The current pop-up is deleted. First visit: black, title « Dernier Croissant » set large in Young Serif, one line « Vous l'avez visité. Vous êtes en train de l'oublier. », a thin instruction « Appuyez pour vous souvenir », and in small at the bottom, as real links: « Sans la 3D », « Sans le son », « Passer le film ». That click also allows sound. Keyboard and screen reader ready. Returning visitors start directly at EXT-1.
7. **Walk EXT-1 → 2 → 3 → door** as in CINEMA C, ending in warm light. If the hall does not exist yet, end at the door.
8. New social image and favicon made from the real frame.

## Done when
- A screen recording across video end → live shows no jump in position, colour or brightness (measure the pixel difference and write it in the commit body).
- The first frame, seen at 300 px wide, is readable and intriguing. Nothing on screen but the world.
- First view ≤ 1.2 MB without video. `npm run check` passes.

## Git
`git pull --rebase`, commit, push: `awel taswira: el film youfa wel denya tebda`
