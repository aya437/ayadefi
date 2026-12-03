# Challenges: required elements and their status

Checked on the night of 3 December 2026 by playing the site (`npm run dev`) and with `npm run check`.
✅ done and verified · 🟡 working example, the team room finishes it · ❌ missing

## National subject 2026: the museum of humanity's successes

| Element | Status | Where |
|---|---|---|
| A museum (visits, themed rooms, unusual collections) | ✅ | Map of the mind, grand hall with cases, 9 rooms, glass cases, plaques, audio-guide, guestbook |
| About humanity's successes, from 2006 to 2046 | ✅ | Real: reCAPTCHA 2007, CRISPR 2012, Ocean Cleanup 2013, black hole 2019, mRNA 2020, ChatGPT 2022; imagined: 2038, 2039, 2046 |
| Memories of the future fading | ✅ | Whole story; refus scene; Grand Oubli |
| Open to everyone, accessible | ✅ | `/plan` (no 3D, same game), keyboard, focus, screen-reader announcements, reduced motion and effects, text size 200 %, subtitles for every voice |
| Make people want to build the future | ✅ | Finale: the dark future is overturned; the visitor writes what they will build, it becomes a star |

## CGI: All in sur l'expérience utilisateur (room 1)

| Element | Status | Where |
|---|---|---|
| Directly integrated into the main project | ✅ | `/salle/1`, a room of the museum |
| Real added value | 🟡 | Calibration of one's own doubt: example plays one card; team builds 5 cards, shards for hints, personal route |
| At least one casino mechanic | ✅ | Cards, bluff, bets by certainty (example) |
| Smart AI component | ✅ | `askAI('croupier')`: AI writes bluffs from verified facts only and adapts remarks; truth decided by the game (`api/ai.ts`) |
| No real money | ✅ | « On ne joue pas d’argent », honest odds on the roulette plaque |
| Casino bonuses | ✅ | 404 « Rien ne va plus », card-style tickets in the notebook, chip and card sounds in the kit; 🟡 roulette random-visit button (team) |
| Demo online | 🟡 | Needs the Vercel deploy (README) |

## Deliwrapp & Co: To IA or not to BE (room 2)

| Element | Status | Where |
|---|---|---|
| Chatbot integrated in the web app | ✅ | `/salle/2` |
| 5 to 8 answers, automatic conclusion | 🟡 | Scripted and AI detective support it (`limit`, verdict on the last answer); example asks one question |
| Suspicious, teasing, respectful tone; leave any time | ✅ / 🟡 | Server prompt and scripted replies; « Retour au plan » always visible; team adds « Quitter l’interrogatoire » |
| Investigates, contradictions, traps | ✅ | Trap on question 5 (scripted), the AI receives the full transcript |
| Justified verdict that acknowledges uncertainty | ✅ | `verdict`: kind, %, three reasons, one reason it may be wrong |
| Answer yourself or make an AI answer | 🟡 | Team: secret choice revealed after the verdict |
| `s2-end` closes the scene | ✅ | Example plays it before `complete()` |

## BGH: Data Detective (room 3)

| Element | Status | Where |
|---|---|---|
| A result already displayed | ✅ | « Oubli 47 » in the top bar from the start (also on `/plan`) |
| Consult the source data or the rule | ✅ | One click on the badge: rule, every step with its value, 14 days of readings, visits |
| Replay an inconsistency, compare initial and corrected | ✅ / 🟡 | Pure tested function for missing, inconsistent, duplicate (`core/veilleur.test.ts`); example shows the missing case; team does all three |
| Accept or keep the anomaly, choice and reason viewable | ✅ | Register in the notebook (« Registre du Veilleur ») and `/plan`, with time |
| Integrated in the national project | ✅ | The index drives the story: its threshold starts the Grand Oubli |

## CESI Arras: Faire revenir une mascotte d'antan (Lune)

| Element | Status | Where |
|---|---|---|
| Original mascot, coherent with the app | ✅ | Lune, a crescent of light; expressions by angle and glow only (`museum/Lune.tsx`) |
| Reacts in at least 3 situations | ✅ | Arrival, locked room (refus), failed quiz, success, inactivity, the Grand Oubli (lost) |
| Really useful help | ✅ | « M’y emmener » flies the visitor to the room they need next |
| Reduce, silence, slider « discrète ↔ bavarde », saved | ✅ | Réglages → Lune (saved in local storage) |
| Bonus « mode Clippy » | ✅ | Deliberately insistent bubble every 20 s |
| Keyboard, understandable without sound, reduced motion | ✅ | Real button and menu, text bubbles, animations off with reduced motion |

## Bug dans la matrice

| Element | Status | Where |
|---|---|---|
| Discreet, identifiable incoherences, natural in the universe | ✅ | Seven, listed in `docs/BUGS-MATRICE.md` |
| Clues let the visitor investigate | ✅ | Notebook page « Quelque chose cloche (n/7) » with one hint each |
| Document: number, description, location, narrative intention | ✅ | `docs/BUGS-MATRICE.md`, linked at the end of the README with a spoiler warning |

## Robustness checks

| Check | Result |
|---|---|
| Whole story without any audio file | ✅ subtitles with reading time |
| Without an AI key | ✅ « mode hors ligne », scripted versions |
| Reload during the finale | ✅ grey museum with the object (state saved at the start of the Grand Oubli); recalls already given are kept |
| Damaged saved data | ✅ clean restart (tested in `progress.test.ts`) |
| Phone (375 × 812) | ✅ map and rooms usable |
| No WebGL | ✅ redirects to `/plan` |
