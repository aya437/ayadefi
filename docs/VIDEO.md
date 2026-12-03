# The intro film: how to land on the first frame

The last frame of the film **is** the first frame of the live site. Nobody must see where one ends and the other begins.

1. Run `npm run premiere-image`. It writes `public/video/premiere-image.png` (1920×1080) and `premiere-image-4k.png`: the exact frame EXT-1 (the causeway, the dome, the moon in the slit, the walker with the lantern), frozen, no interface.
2. Make the film so that its **last shot ends on that image**: use it as the end frame (image-to-video end keyframe, or match it by hand). The camera slows down to a full stop on it.
3. No text and no logo in the last 2 seconds. The sound ends on still water and one far bell.
4. Run `npm run video -- your-film.mp4`. It encodes `public/video/intro.mp4` (1920×1080, H.264, yuv420p, bt709, 30 fps, fast start, at most 8 MB) and **dissolves its last 15 frames into `premiere-image.png`**, so even an imperfect ending lands exactly. It also writes `public/video/poster.jpg`.
5. On the site: the film plays after « Appuyez pour vous souvenir »; the live scene is compiled and frozen on EXT-1 underneath; at the end the film fades into the world.

Without a film, the site plays a real-time prologue made with the same scene.
