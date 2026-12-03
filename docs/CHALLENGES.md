# Challenges: status of every required element

Rewritten for the new story (prompt 01). ✅ done · 🟡 example only (team or later prompt) · ❌ missing. Checked again in prompt 14.

## National subject: « Le musée des réussites de l’Humanité »

| Required | Status | Where |
|---|---|---|
| A museum of humanity's successes, 2006 to 2046 | ✅ | Nine rooms, six memory rooms with sourced « Archives » (2006–2026) and labelled fiction « Souvenir de 2046 » (`src/content/rooms.ts`) |
| Real people before companies | ✅ | Karikó and Weissman, Zhang Yongzhen, Şahin and Türeci, Fei-Fei Li and 49 000 annotators, Tony de Brum and Selina Leem, Sophie Howe, Hanny van Arkel, the Foldit players |
| Successes, never cynical | ✅ | Tone rules in DIRECTION §1 and §6 |
| Sources | ✅ | Each cartel carries its source; `/credits` lists them all |
| Accessible without 3D | ✅ | `/plan`, same rooms and same ending |

## CGI: All in sur l’expérience utilisateur (room 1, Le Salon de la Roulette)

| Required | Status | Where |
|---|---|---|
| Integrated into the main project | ✅ | The roulette is the door of wing 1; its prize opens a memory room |
| Real value | 🟡 | Example plays the full loop; team builds the real wheel |
| Casino mechanic, twisted | 🟡 | Hidden year, odds 0 % → 100 % when the clue's action is done |
| Smart AI | ✅ / 🟡 | `croupier` task: remarks + rephrased clue, never on the hard level, never knows the action (server rule) |
| No real money | ✅ | Bets are time |

## Deliwrapp & Co: To IA or not to BE (room 2, Le Poste de Contrôle)

| Required | Status | Where |
|---|---|---|
| Chatbot integrated, 5 to 8 answers, automatic verdict | ✅ / 🟡 | `inspecteur` task and scripted inspector (8 questions, a contradiction trap); team builds the full room |
| Suspicious, funny, respectful; leave at any time | ✅ / 🟡 | Persona Inspecteur Turing-46 in `api/ai.ts`; exit always visible |
| Justifies, admits uncertainty | ✅ | Verdict with percent, three reasons and one doubt |

## Capgemini: Casse-site (room 3, L’Atelier de Casse)

| Required | Status | Where |
|---|---|---|
| Our own brick breaker | 🟡 | Bricks are the worst of the 2026 web; example breaks them by click, team builds the game |
| Integrated, hosted | ✅ | The workshop opens wing 3; the last brick gives the lamp of the whole story |
| We break something | 🟡 | Team |
