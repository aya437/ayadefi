# CINEMA: floor plans, shots and camera moves

This is the shooting script. `DIRECTION.md` says what the place means; this file says **where everything stands and how the camera passes through it**.

**Units and axes.** Metres. In every space the visitor enters at the origin and walks towards **−Z**. X is right, Y is up, floor at Y = 0. Eye height 1.6. Lenses are written as full-frame focal lengths; vertical fov: 24 mm = 53°, 28 = 46°, 35 = 38°, 50 = 27°, 85 = 16°.
**The numbers are the starting point. The picture decides.** Keep the layout and the intention, adjust positions until the frame is beautiful.

---

## A. The camera system

One system for the whole site, `src/museum/camera/`. It replaces the orbit rig.

**Data, not code.** Each space exports a `Shotlist`:
```ts
interface Station {
  id: string
  eye: Vec3; look: Vec3; lens: number        // the composed frame
  focus?: number                              // metres, default = distance to look
  headroom?: { yaw: number; pitch: number }  // how far the head may turn, default 60 / 20
  next: { to: string; via?: Vec3[]; lookVia?: Vec3[]; seconds?: number; ease?: 'walk' | 'drift' | 'reveal' | 'heavy' }[]
  hotspots?: string[]                         // exhibits you can lean into from here
  arrival?: 'settle' | 'breathe' | 'still'
  light?: string                              // light cue played on arrival
}
```

**Rules of movement**
1. **Eye and gaze are two separate splines** (centripetal Catmull-Rom, re-sampled by arc length so speed is even). **The gaze leads the body**: it starts 250 ms before the feet and arrives 200 ms earlier. This single rule is what makes it feel human.
2. Speed is a curve, not a tween: accelerate over 0.6 s, cruise 1.3–1.6 m/s, decelerate over 1.1 s. Long legs may reach 2.4 m/s. Never linear, never bouncy, never overshoot.
3. Final smoothing with a critically damped spring on position (0.18 s) and rotation (0.12 s), frame-rate independent. A new destination mid-walk bends the path, it never stops or jumps.
4. **The body:** bob 1.2 cm vertical and 0.6 cm lateral at step frequency, scaled by speed. Roll up to 0.6° into curves. At rest, slow noise: 3 mm and 0.12°, 6 s period.
5. **Lens changes happen while walking**, never at rest, at most 8 mm per second. Leaning in goes 28 → 50 mm while stepping forward 40 % of the distance.
6. Free look: pointer drag and arrow keys add an offset to the gaze, spring-limited by `headroom`, and the head returns in 1.6 s after 2.5 s without input. On desktop the resting pointer adds 1.5° of parallax.
7. Scroll moves **along** the current path (scrubbable forward and backward, with inertia), and past the last 15 % the walk finishes by itself. The visitor can stop in the middle of a walk.
8. Nothing passes closer than 0.5 m to the lens except objects placed there on purpose to wipe the frame.
9. **Every walk crosses something**: a column, a curtain, a rack, a door frame passes close by. Parallax is what gives scale. No path runs through empty air.
10. Maximum 1 "big" move per space (marked ★). Everything else is calm so that it counts.

**Optics** (one composer pass set, quality-dependent): focus falloff only when leaning in or marked `focus` (half resolution, high and medium only); exposure adapts over 1.2 s when passing between dark and bright; fine grain 2 %; vignette 12 %; warm halation around real lamps only (round, soft, no square). No chromatic aberration, no lens dirt.

**Story shots** (entering the museum, sitting, Grand Oubli, dawn) are sequences on the same system: a list of stations with times, sound cues and light cues in `src/museum/camera/sequences.ts`. During a sequence the visitor keeps free look at 50 %, can skip, and bars never appear.

**Reduced motion:** dissolve between stations, 250 ms. Story shots become 3 to 5 still frames.

**Tools to build with it:** `/dev/camera/<space>` draws the paths and stations, lets you fly freely, and **K** copies the current eye, look and lens as a `Station` line. `?station=<space>.<id>` freezes the exact frame for the screenshots. A 16:9 and a thirds overlay with **G**.

**Reframing.** Frames are composed at 16:9. On a portrait phone keep the subject: widen the vertical fov so that at least 70 % of the composed width stays visible, then tilt 3° down; allow an `eyePortrait/lookPortrait` override.

---

## B. The axone (the passage between spaces)

Curved tunnel, 14 m long, turning 70°, 2.4 m wide, 3 m high, built **like a real axon**: myelin sleeves of pale plaster, 3 m each, slightly swollen between their ends, and a **bare brass ring** between two sleeves (nodes of Ranvier) with a small lamp at its crown. A fibre runs along the crown; a thread 1 cm wide runs in the floor. Pace 1.5 m/s, about 10 s; scroll goes faster.
- The signal **jumps** from ring to ring: it pauses 60 ms on each, the lamp warms, then it is at the next. Every footstep sends a small impulse along the floor thread that runs a few metres ahead and dies: it shows the way.
- 0–4 m: behind you the light of the last space shrinks on the walls.
- 5–8 m: **the darkest part**, the curve hides both ends. The scene swap happens here, when the next space is loaded and compiled. If it is not ready, the visitor walks a little slower and the rings fire faster.
- 9–14 m: the colour and the **sound** of the next room arrive 2 s before its picture. The passage ends on a **synapse door** (40 cm of dark gap, spark, warm grains, the leaves open). The first frame of the room is framed by it.
For a forgotten room, the impulse slows, turns grey and dies before the gap.
Sound (prompt 12): a very low slow pulse, felt more than heard; a soft tick on each ring, moving in space; a breath of grains at each synapse; total silence when a path dies.

---

## C. Exterior: the causeway and the façade

*Brain: the black water is spinal fluid; the drum and dome are the cell body; the eight great roots are dendrites leaving the building; the causeway is an axon, and its low lanterns are its rings: the signal jumps from lantern to lantern towards the door, which is a synapse.*

**Plan.** Black still water to the horizon. Stone causeway 3 m wide from z = +6 to z = −62, slightly curved (bulge of 2 m to the right at z = −30), 40 cm above water, with a low lantern every 12 m, only three of them lit. Museum: round drum, radius 24, centre (0, 0, −88), height 9, with one door 5 m high at z = −64. On the drum, a pale ribbed dome, radius 22, open like an observatory: a 4 m slit runs over the crown from front to back. Eight great dendrite roots leave the drum, dive under the water and come out again far away as thin branches with a few small lights. Fog swallows everything beyond 160 m. The moon: thin crescent, far behind, seen **in the slit**.

| Station | Eye | Look | Lens | Frame |
|---|---|---|---|---|
| **EXT-1 ★ first frame** | (−1.2, 1.1, 4) | (0.5, 13, −88) | 28 | Very low, almost on the water. Causeway leads from bottom left to the door. Dome in the upper two thirds, moon in the slit on the right third line. One person, 1.7 m tall, at z = −46 with a lantern: the only warm point except the door. The reflection doubles everything. The bottom 12 % stays dark and empty |
| EXT-2 | (0.6, 1.6, −30) | (0, 9, −88) | 28 | Ribs now huge, the dome cuts the sky |
| EXT-3 | (0, 1.6, −56) | (0, 4.5, −66) | 35 | The door, ajar 40 cm. Amber blade of light on wet stone |

**Moves.** EXT-1 holds still for 1.5 s after the video, then the water wakes first, then the lantern moves, then the camera rises 50 cm and starts (`reveal`, 7 s to EXT-2). Walking, the dome climbs and hides the moon: the light goes colder, and the door becomes the only light. EXT-3: the door opens inwards as you come (heavy, 3.2 s), the exposure blooms warm then settles into the hall.

---

## D. La Salle des Pas perdus (the grand hall)

*Brain: the nave is inside the cell body. The twelve ribs are long pyramidal dendrites rising as columns, held by numbered brass collars at 2.4 m, knitting the vault above 3.5 m where plaster becomes fibre. The coffers of the vault are brain folds. The chandelier is the nucleus: each remembered room sends its impulse home along the ribs and lights a branch. The three great doors are synapses.*

**Plan.** Round nave, inner radius 16, centre (0, 0, −19). 20 m high. Twelve ribs leave the floor at radius 15, branch at 8 m and again at 13 m, and knit the vault. Oculus 5 m wide, off-centre at (4, 20, −22), one moonbeam falling on the floor at (−2, 0, −18). Vestibule z 0 to −4, only 3.2 m high: **low ceiling first, so the nave explodes open.**
- Selma's desk: crescent in walnut, 6 m long, at (−7.5, 0, −13), turned to the entrance. One brass lamp. Behind it, the cloakroom: rows of hooks, 40 empty, one with a coat.
- The three great doors placed to be discovered in one slow look from the centre: **Wing 1** at (−13.5, 0, −26), **Wing 2** at (0, 0, −34.5), **Wing 3** at (13.5, 0, −26). 5.5 m high, each with its crescent in brass above, carved threshold, a different material: green leather, grey steel, raw wood.
- Temporary gallery: opening at (14, 0, −12), banner 7 m high hanging beside it.
- Chandelier: hanging tree of 420 bulbs (instanced), 9 m across, from y = 18 down to y = 8, centre (0, 0, −19), three main branches, each pointing to a wing.
- Two long benches, one rope line, one ladder left by someone, four visitors far apart, standing still, seen from behind.
- Gallery balcony at y = 8, only a rail and dark arches.

| Station | Eye | Look | Lens | Frame |
|---|---|---|---|---|
| HALL-1 | (0, 1.6, −3.2) | (0, 2.2, −19) | 35 | Still under the low ceiling. A dark band above, the beam ahead, a figure in it |
| **HALL-2 ★ the reveal** | (0, 1.6, −8) | (0, 11, −22) | 24 | The ceiling edge slides off the top of the frame, the look climbs: ribs, chandelier, oculus |
| HALL-3 desk | (−4.2, 1.6, −11) | (−7.8, 1.35, −13.4) | 40 | Desk lamp, three tickets, Selma from behind hanging up a coat. Nave blurred at right |
| HALL-4 centre | (0.8, 1.6, −19) | (0, 3.2, −34) | 28 | Under the chandelier. Three doors in one slow look |
| HALL-W1 / W2 / W3 | 4 m before each door | crescent above the door | 35 | Door symmetrical, very tall, plaque at eye level |
| HALL-5 gallery | (9.5, 1.6, −13) | (15, 3, −12) | 35 | The banner, moons glowing inside |

**Moves.** HALL-1 → 2 is the big one: 4.5 s, the eye walks at constant speed while the gaze starts late and climbs from 2.2 to 11 m; sound opens from dry to a 6 s echo exactly as the ceiling edge leaves the frame. From HALL-3 to HALL-4, pass **behind a rib** so that it wipes the frame. Coming back from a room, the visitor arrives from that wing's door facing the chandelier, and a new branch lights up, bulb by bulb, 3 s.

---

## E. Trial rooms: one shared skeleton, three sets

*Brain: each trial room is a synapse chamber; its door opens only for the strongest impulse, the one the visitor brings back by winning.*

Each has the approach (ENTER), the place where the team's project is played (PLAY), and the exit. At PLAY the camera is locked square to a **play surface** and the project's HTML takes the whole screen on it, with no panel.

**Salon de la Roulette.** Octagon, 11 m across, ceiling only 3.4 m. Heavy green-black curtains, four dim mirrors that show the room slightly **wrong** (one less chair). Wheel 4 m wide sunk 30 cm in the floor at (0, 0, −7.5). A single shade hangs 1.5 m above it. Croupier's empty chair. A shelf at left with forgotten toys, among them a game controller.
ENTER (0, 1.6, −1) → look (0, 0.6, −7.5), 35 mm, curtain in the foreground left which the camera brushes past · CIRCLE: a quarter turn around the wheel, eye drops to 1.25 · **PLAY ★**: eye rises over the wheel to (0, 3.0, −6.4), look straight down at the wheel (0, 0, −7.5), 35 mm, 3.4 s, the wheel ends perfectly centred.

**Poste de Contrôle.** Corridor 2.6 m wide and 9 m long with rope lines folding for a queue of nobody, then the booth: desk at (0, 0, −11), glass with a round speaking hole, empty chair on your side, the inspector as a lit silhouette behind frosted glass. Wall clock without hands. Through a side window: a night road, sodium lamps, no cars.
ENTER (0, 1.6, −0.5) → (0, 1.5, −11), 50 mm, long lens squeezes the ropes · the walk follows the folds of the rope, twice, politely: 6 s, skippable by one more scroll · **PLAY ★**: you sit. Eye drops from 1.6 to 1.15 in 1.4 s with a chair sound, (0, 1.15, −9.6), look (0, 1.35, −11.4), 40 mm.

**Atelier de Casse.** Workshop 14 × 18 m, 9 m high, gantry crane, chains, work lamps on tripods, rubble, dust sheets. The wall stands at z = −15, 9 m wide and 6 m high, made of real-size objects of the 2026 web.
ENTER (−3, 1.6, −1) → (2, 2.5, −15), 28 mm, from behind a tarpaulin you push aside · along the wall, close, reading it · **PLAY ★**: crane back from (0, 1.6, −11) to (0, 3, −4.5), look (0, 3, −15), 35 mm, 3.6 s, the entire wall enters the frame.

---

## F. Les Hasards heureux (the storeroom)

*Brain: the racks follow a hippocampus spiral; the sheets hang from fibres; rings on the racks light as you pass.*

**Plan.** 12 × 26 m, 6 m high. Two lines of racks, 4 m high, make three aisles; the path is an **S** through them. High slatted windows at right throw long raking bars of light. Crates, paintings turned to the wall, a stuffed bird, a ladder on wheels. Four things under white sheets: A (−2.5, 0, −7) WhatsApp 2009, B (3, 0, −12) gaming graphics card 2012, C (−3, 0, −17) Instagram 2010, D (2.5, 0, −21) small: Hanny van Arkel 2007 / Foldit 2011. The « 2026 » line at z = −22.5, then a raised platform with two crates still closed, stamped 2031 and 2044.

| Station | Eye | Look | Lens |
|---|---|---|---|
| HAS-1 | (0, 1.6, −1) | (−1, 1.6, −12) | 28, rack in the near left, bars of light across |
| HAS-A, B, C, D | 2.2 m from each sheet, eye 1.5 | the sheet's centre | 40 |
| HAS-2046 | (0, 1.6, −21) | (0, 1.2, −25) | 35 |

**The signature move ★.** The visitor guesses « À quoi ça servait, au départ ? ». Then **they pull the sheet**: press and drag, the cloth resists, slides and falls (vertex cloth animation, 1.6 s, not simulated physics), dust rises **through the bars of light**, and the camera takes half a step back, exactly like a person would. Between two sheets, always pass close behind a rack: objects at 60 cm wipe the frame.

## G. La Vie connectée (the long gallery)

*Brain: star-shaped cells (astrocytes) hold the long gallery; the scroll ribbon is fed by them like a nerve.*

**Plan.** 4.2 m wide, 46 m long, 5 m high. Black felt on walls. The ribbon of glowing paper, 60 cm wide, starts at the entrance **on the ceiling**, comes down the left wall at z = −12, crosses the floor as a raised glass strip at z = −20, climbs the right wall, hangs like a hammock at z = −30, and ends, cut, in a glass case at z = −40. It is the only light and it moves: a feed, scrolling towards you, faster than you walk. Five niches in the walls, each with one person's object: (−2.1, −8) a driver's worn phone holder, (2.1, −13) a small kiosk sign and a basic phone, M-Pesa 2007, (−2.1, −19) a folded map with a blue dot, (2.1, −25) a house key with a tag, (−2.1, −31) a tablet on a kitchen table, a grandmother calling. « 2026 » line at z = −35.

| Station | Eye | Look | Lens |
|---|---|---|---|
| VIE-1 | (0, 1.6, −1) | (0, 2.6, −40) | 24, one-point perspective, ribbon racing overhead |
| VIE-N1…N5 | 1.4 m from each niche | the object | 50, everything else black |
| VIE-END | (0, 1.45, −37.6) | (0, 1.1, −40) | 50 |

**The signature move ★.** Here, scrolling the page **is** scrolling the feed. The more you scroll, the faster the ribbon runs and the less you advance. If the visitor scrolls normally they get there; the niches are calm when you stop. After z = −35 the ribbon slows, post after post, its light turns from blue-white to lamp, and stops. Case: « Félicitations. Vous êtes arrivé au bout. En 2026, vous n'auriez jamais vu cet écran. » Then 4 seconds where **nothing asks for anything**. The sound of the room is your own breath.

## H. La Pièce vide (health)

*Brain: the only room where the living matter withdraws: clean white, almost no fibre. Nothing happened here, and the brain is quiet.*

**Plan.** First a corridor, 2.2 m wide, 9 m long, hospital green up to shoulder height, for the real past: three framed photographs' worth of objects (no photos of real people needed): Karikó's bench with a refused grant letter (−1.1, −3), the published genome as a long printed strip along the wall (1.1, −5.5), the vaccine vial, very small, alone (−1.1, −8). Then « 2026 » and a door with a round window. Behind: **18 × 18 m, 6 m high, white, empty.** Frosted windows along the left. In the middle of the floor, one kitchen chair. On the far wall, 14 m away, a wall calendar, *janvier 2041*, and one frame, small. In the floor, four thin brass lines: J0, J2, J5, J30.

| Station | Eye | Look | Lens |
|---|---|---|---|
| VID-1 corridor | (0, 1.6, −1) | (0, 1.5, −10) | 35 |
| **VID-2 ★ the door** | (0, 1.6, −9) | (0, 1.6, −27) | 24 |
| VID-J0…J30 | on each brass line, z = −13, −16, −19, −24 | calendar | 28 → 50, closing in |
| VID-FRAME | (1.5, 1.6, −25.6) | the frame | 60 |
| VID-MAP | (0, 1.6, −18) | floor, (0, 0, −22) | 28 |

**The signature move ★.** The door opens and the eye is **blinded**: exposure takes 2.5 s to come down, and there is nothing. Birds. The visitor looks for the exhibit. Walking the four lines lights a single quiet sentence in the floor each time. At the frame: « LE MONDE CONFINÉ », *une jamais imprimée*. Then the slider, as a brass handle in the floor rail, 0 to 30 days: push it and the white floor fills with grey points, a world map of cases, the daylight goes down, the birds stop one by one. Let go: it springs slowly back to the empty room. **Let the visitor want the room empty.**

## I. Vingt Watts (generative AI)

*Brain: the machines are dead black hulks with no fibre at all; the one bulb is wired to a single living dendrite. At the bulb, the hum stops and a single impulse arrives.*

**Plan.** Hall 24 m wide, 50 m long, 16 m high, steel grating floor over blackness. Both sides: black server hulks like ship hulls, 10 m high, instanced, tiny red lamps. At z = −20 two cooling-tower models 9 m high with slow steam, and between them a plate: « 2025. Un modèle d'IA. » The path climbs a ramp to a bridge at y = 2.5. On the bridge, the annotators' wall: thousands of tiny hand-written labels (chat, chien, vélo, chat) hanging from wires, for Fei-Fei Li's ImageNet and the people who labelled it. « 2026 » at z = −33. Then the hulks stop and there is one plinth at (0, 0, −42), in the dark, under a glass cloche, **the bulb**.

| Station | Eye | Look | Lens |
|---|---|---|---|
| VGT-1 | (0, 1.6, −1) | (0, 6, −30) | 24, tiny visitor between hulls |
| VGT-2 bridge | (0, 4.1, −16) | labels around you, at 60 cm | 50 |
| VGT-3 | (0, 4.1, −26) | (0, 1.2, −42) | 85, a far warm dot between the towers |
| **VGT-4 ★ the bulb** | (0, 1.35, −40.9) | (0, 1.2, −42) | 60 |
| VGT-5 look back | (0, 1.35, −43.2) | (0, 6, −10) | 28 |

**The signature move ★.** VGT-3 → VGT-4: 9 s, one take, lens from 85 down to 60 while walking: the dot becomes a fist-sized bulb while the machines slide out of the frame on both sides, **and the hum drops away floor by floor until only the filament sings.** Then Selma: « Retournez-vous. » From behind the bulb the visitor sees the power station through the glass: same frame, two sizes of one idea. « 20 W : un cerveau humain. »
Small stations near the plinth: the « 100 % humain » label, and the heat pipe that leaves the hulls and warms a tiny lit model house.

## J. La Chaise de 2100 (climate)

*Brain: wide flat fans like Purkinje cells form the ceiling of the plenary; the small chair sits under one fan.*

**Plan.** Round chamber, radius 11, centre (0, 0, −14), 7 m high, with a ring of windows from 1.4 to 3 m: **outside, the sea surface is at 1.9 m, halfway up the glass.** Concentric desks: 3 rings, 195 name plates (instanced, real paper, no logos), papers, glasses of water, jackets left on chairs. Lamps at desks, a few lit. Tony de Brum's place is in the second ring at (−4.5, −12): a plate « Îles Marshall », a small coconut-leaf pin (documented, check it), and his story. Centre ring, facing the entrance: the small chair at (0, 0, −17), plate « Réservé : les habitants de 2100 ».

| Station | Eye | Look | Lens |
|---|---|---|---|
| CLI-1 | (0, 1.6, −3.5) | (0, 1.9, −24) | 28, sea line across the whole frame, desks in silhouette |
| CLI-2 | an arc along the second ring | plates passing at 70 cm | 40 |
| CLI-DB | (−3.4, 1.35, −11) | (−4.5, 0.9, −12) | 50 |
| **CLI-SIT ★** | (0, 0.95, −16.8) | (0, 1.5, −6) | 35 |

**The signature move ★.** The visitor sits in the chair: the camera turns 180° while it goes down to **95 cm, a child's eyes**. The desks are now tall, the adults' chairs are big, and all 195 lamps turn towards you one ring after the other. A motion is read. You vote with a wooden paddle: pour, contre, or « je demande pourquoi ». Whatever the choice, the chamber answers with what it would mean in 2100, honestly. The water outside goes down by two centimetres. Only two.

## K. La Chambre forte (the vault)

*Brain: the drawers line a hippocampus spiral; each drawer is a small ring that lights when the letter's impulse reaches it.*

**Plan.** A rock tunnel 3 m wide, 22 m long, going **down** 2 m, frost on the walls, breath visible. A round steel door 3 m wide. Then the vault: a cylinder, radius 9, 16 m high, centre (0, −2, −34); its whole wall is drawers, 12 × 8 cm fronts, about 6 000, instanced, each with a tiny light and a handwritten name. In the middle, a writing desk, one chair, paper, a real pen, an empty lamp socket. A rolling ladder. Above, a round skylight, dark.

| Station | Eye | Look | Lens |
|---|---|---|---|
| CHF-1 | (0, 1.6, −1) | down the tunnel | 35 |
| CHF-2 ★ | (0, −0.4, −25.5) | (0, 6, −36), then down to the desk | 24 |
| CHF-DESK | (0, −0.75, −33) | paper on the desk, 35° down | 40 |
| CHF-DRAWER | (3, −0.4, −39) | drawer with the visitor's name at eye level | 60 |
| CHF-DAWN | (0, −0.4, −34) → rising to (0, 9, −34) | drawers, then the skylight | 28 |

**The moves.** The visitor puts their lamp in the socket: light climbs the drawers ring by ring, 16 m, 5 s. They write. The stamp falls. The sheet folds, the drawer takes it and closes with a wooden sound. Then ★ **the last shot of the site**: the camera leaves the body for the first and only time. It rises through the cylinder of lit drawers, passes the skylight, comes out above the museum, and finds the **first frame again, EXT-1, now at dawn**: same composition, moon full and pale, pink water, all lanterns lit, and no one on the causeway, because you are home. 14 s, one take, no cut.

---

## L. Le Grand Oubli, shot by shot (about 45 s, can be skipped)

*Brain: connections cut one by one, far ones first; the last impulse of the building runs to the visitor's feet and enters the lamp. Each recall rebuilds one path from the lamp to its wing. Dawn: every path at once, slow as breathing.*

1. The round steel door opens on **the hall**, which is impossible. Two steps. Silence.
2. The chandelier goes out bulb by bulb, from the outside in. The camera cannot stop looking.
3. Pieces of rooms appear in the wrong places: the small chair in the middle, a white sheet on Selma's desk, the ribbon of the feed stopped in mid-air.
4. Things are **left out**: a door with no handle, then no door, then no wall. The fog of the exterior stands where the nave was.
5. Selma starts the sentence of the beginning, loses the last word, starts again.
6. Black, 2 s. The site really looks reloaded: the first screen, the first frame, the first words.
7. Except that at the bottom left, instead of a ticket, there is a lamp. And it is warm.
