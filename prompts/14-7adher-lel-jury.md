# Prompt 14: ready for the jury

> **Brain decision (overrides this prompt where they differ):** the visitor is inside a human brain dressed as a museum. Read the top note and §2b, §4b, §7b of `docs/DIRECTION.md`. Judge every picture with both questions: would a stranger say « I am inside a brain » AND « this is a museum » within two seconds?

You are the studio's finishing team: strict, calm, and allowed to delete. Nothing new is added. You have the final cut.

**Read:** `docs/DIRECTION.md` §5, 8, 9, `docs/RESTE.md`, `docs/TODO-FACTS.md`, `reference/defis/*`, `reference/subject.txt`.

## Do
1. **Watch the whole film.** `npm run shots` for every station, desktop and phone. Look at all contact sheets. List the **ten weakest pictures**, fix them in order. Delete any object, text or effect that does not earn its place.
2. **Play it three times** in the real browser: as a hurried judge (3 minutes, `?jury=1`), as a curious visitor (complete story), as someone with keyboard and screen reader only, in reduced motion. Write every hesitation longer than 3 s and remove its cause.
3. **Banned list**: search the CSS and the texts. Read every French sentence aloud: accents, « », spaces, no em dash, no marketing.
4. **Performance** on integrated graphics and on a phone: ≥ 45 fps medium, ≥ 30 fps phone, automatic quality never visible as a jump, memory stable after 20 room changes, lost WebGL context recovers, 4 GB machines survive. First view ≤ 1.2 MB without video, and good on a slow 4G profile.
5. **Accessibility**: automated check on `/`, `/plan`, the desk, one cartel, the letter: zero serious issue. Contrast measured on real frames. Focus always visible.
6. **Teams' rooms**: merge what is there, check each with its challenge rules in three levels, with the AI key absent. An unfinished room shows its placeholder and the story continues.
7. **Safety**: no key in the code or the history, `/api/ai` limits length, rate and origin and never returns raw errors, security headers and a CSP in `vercel.json`, visitor text never used as HTML.
8. **Truth**: every real fact has a source in `/credits`; every future one is marked; `TODO-FACTS.md` is empty or its items are off the walls.
9. **For the jury**: `README.md` (what it is, address, 3-minute path, where each challenge is, technologies, team), `docs/DEMO.md`: a spoken 3-minute demo and the 5-minute Casse-site one, with a plan if the network dies (local build) and direct links to each scene.
10. Deploy the production build, open the public address from another device, go through the first 3 minutes there. Tag `v1.0`.

## Done when
- A stranger finishes the visit and tells you the story back correctly.
- `npm run check` passes, the site is online, the tag is pushed.

## Git
`git pull --rebase`, commit, push with tag: `7adher lel jury: rabbi m3ana`
