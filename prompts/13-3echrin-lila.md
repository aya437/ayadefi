# Prompt 13: the temporary exhibition, languages, small treasures

> **Brain decision (overrides this prompt where they differ):** the visitor is inside a human brain dressed as a museum. Read the top note and §2b, §4b, §7b of `docs/DIRECTION.md`. Keep the brain decision in every new piece (DIRECTION top note, §2b, §4b, §7b).

You finish what makes people stay and talk about it. Do the parts in this order and stop when time is short: each one is complete alone.

**Read:** `docs/DIRECTION.md`, `docs/CINEMA.md` D (gallery), `reference/concept-brief.txt` §4 and §5, `reference/defis/*`.

## Do
1. **« 20 ans de Nuit de l'Info, 2007–2026 »**, in the gallery off the hall. A curved dark room, 20 moons on the wall, one per edition, from new to full, each a lamp with one line: year and **real theme only**, taken from the official archives on nuitdelinfo.com. A theme you cannot confirm is shown as « archives manquantes », which fits the story. First edition 2007 with 202 students, Tunisia among the host countries (check the sources). One long walk in a curve, the moons waking as you pass. A 21st lamp, imagined: 2031, 4 a.m.
   Banner: « L'exposition ferme à l'aube », with the real time left until 4 December 2026, 08:01 (Paris). After it: « Elle a fermé. Vous pouvez encore entrer, personne ne regarde. »
2. **English and Arabic.** Texts already live in data: add `en` and `ar` for the interface, cartels and Selma's lines, with a fallback to French line by line. Arabic is right to left in the paper interface, with one good subset Arabic typeface (≤ 60 KB, loaded only then). Language is chosen on the audio guide. Write them as a native would, never word for word.
3. **Small treasures**, quiet, never announced: ring the desk bell three times; stay 30 s on a bench and someone sits beside you; look at the moon for 10 s from the causeway; the coat in the cloakroom has a ticket from 2046 in its pocket with the visitor's arrival hour; the mirror in the salon; the 404 page as a lost roulette ball (it counts for the CGI challenge); the console says something to curious developers; printing any page gives a proper museum sheet.
4. **The guestbook** at the exit: the visitor's own visit as a one-page printed itinerary (rooms, hours, what they restored most, their letter). Local only.

## Done when
- Every date on the 20 moons has a source in the credits. Switching language never breaks a layout.
- `npm run check` passes.

## Git
`git pull --rebase`, commit, push: `3echrin lila: el ma3radh ysakker m3a el fjar`
