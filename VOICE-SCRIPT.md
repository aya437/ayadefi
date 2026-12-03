# Voice script: Dernier Croissant

Every spoken line of the game, in French. `reference/voices/voices.json` holds the same lines for the code.

## How to record it

1. Use one voice per character. Choose a **French** voice from the casting note.
2. Open the files in `reference/voices/`, for example `lune-1.txt`. Paste one whole file at a time. `<break time="2.0s" />` makes the silence I need to cut the lines. If your tool reads it aloud, replace it with an empty line and add a 2-second pause another way.
3. Export one audio file per text file, with the same name: `lune-1.mp3`, `lune-2.mp3`...
4. Keep the voice **clean**: no music, echo or glitch. The game adds the effects.
5. Do not change the order or skip a line. If one sounds bad, generate the whole file again.

If you use human voices, read the same files and leave 2 seconds of silence between lines.

## Lune

**Casting:** Guide of the museum, and the AI of the story. Woman or androgynous voice, around 35, very close to the microphone, calm, warm, slightly tired. Never theatrical.

### File `lune-1` (10 lines)

| ID | When | How to say it | Text |
|---|---|---|---|
| `intro-1` | Intro, first spark | whisper, close | Vous m'entendez ? Bien. Ne bougez pas trop vite. Vous revenez de loin. |
| `intro-2` | Intro | calm | Vous avez tapé quelques mots dans une machine. N'importe quoi. Et elle vous a envoyé en 2046. |
| `intro-3` | Museum appears | gentle, serious | Vous avez tout vu. Et vous êtes déjà en train de l'oublier. |
| `intro-4` | Museum fully visible | small smile | Je m'appelle Lune. Je garde ce musée. Enfin, ce qu'il en reste. |
| `intro-5` | Level choice: facile, moyen, difficile | playful | Avant d'entrer, dites-moi. Vous voulez une nuit douce, une vraie nuit, ou une nuit blanche ? |
| `map-1` | First time on the map | correct yourself after a short pause | Trois salles portent un croissant. Chacune protège un de nos souvenirs. Pardon. Un de vos souvenirs. |
| `map-2` | Visitor inactive for 30 seconds | light | Prenez votre temps. Moi, j'ai toute la nuit. |
| `s1-1` | Enters room 1 | elegant, teasing | Bienvenue au Cabinet du Hasard. Ici, on ne joue pas d'argent. On joue ce qu'on croit savoir. |
| `s1-2` | Room 1 tutorial | clear | Je vous raconte une découverte. Elle est vraie, ou je bluffe. Misez vos éclats selon votre certitude. |
| `s1-3` | Room 1, good answer | impressed | Bien vu. Vous avez douté au bon moment. |

### File `lune-2` (10 lines)

| ID | When | How to say it | Text |
|---|---|---|---|
| `s1-4` | Room 1, wrong answer | amused, then serious | Perdu. J'avais l'air sûre de moi, n'est-ce pas ? Méfiez-vous de ça. |
| `s1-5` | Room 1 finished | dreamy | Vous savez ce que j'aime dans le hasard ? Je ne peux pas le prévoir. |
| `quiz-1` | Any final quiz opens | calm | Une dernière serrure. Elle ne demande pas de la chance. Elle demande de la mémoire. |
| `quiz-2` | Quiz failed | kind | Presque. Respirez, et recommencez. |
| `unlock-1` | Room 1 value becomes 1 | quiet wonder | Vous sentez ? Quelque chose se rallume. |
| `unlock-2` | Room 2 value becomes 1 | hesitant | Encore une lumière. C'est drôle. Je croyais avoir perdu celle-là. |
| `s3-closed` | Room 3 tried too early | too quick | L'atelier est fermé. Il manque deux lumières. Et il n'y a rien à voir, de toute façon. |
| `s3-1` | Enters room 3 | uneasy | Vous avez trouvé l'atelier. J'espérais que vous passeriez devant sans le voir. |
| `s3-2` | Discovers the device | factual | Voici le Veilleur. Il surveille la lumière, l'humidité, et le temps passé depuis la dernière visite. Il en déduit l'oubli. |
| `s3-3` | Room 3 tutorial | clear | L'un de ses chiffres est faux. Trouvez lequel. Puis décidez : le corriger, ou garder le doute. |

### File `lune-3` (10 lines)

| ID | When | How to say it | Text |
|---|---|---|---|
| `s3-alert` | Threshold passed, or the simulate button | urgent, not shouted | Alerte. L'oubli a dépassé le seuil. Ça recommence. |
| `s3-4` | Room 3 stable | a little hurt | C'est stable. Avec moi, il n'a jamais été stable. |
| `s3-5` | The strange object comes loose | worried | Il s'est détaché. Il est froid, non ? Reposez-le, s'il vous plaît. |
| `s3-6` | Leaves room 3 with the object | almost pleading | Ne continuez pas. C'est la première fois que je vous le demande. |
| `p1-end` | Memory 1 collected | touched | Un couloir, une photocopieuse, et des millions de vies. Gardez-le bien, celui-là. |
| `p2-end` | Memory 2 collected | thoughtful | Ils prouvaient qu'ils étaient humains. Et sans le savoir, ils le prouvaient vraiment. |
| `p3-end` | Memory 3 collected | very low | Vous voyez cette date ? Moi, j'appelle ça un anniversaire. |
| `no-p1` | Enters dark room passe-1 | searching, broken | Il y avait une femme. Un couloir. Une machine qui faisait des copies. Elle s'appelait... Elle s'appelait... |
| `no-p2` | Enters dark room passe-2 | searching, broken | Des mots tordus. Des millions de gens les lisaient. Pourquoi est-ce qu'ils les lisaient ? |
| `no-p3` | Enters dark room passe-3 | searching, broken | Un écran vide. Quelqu'un écrit bonjour. Et quelque chose répond. Qui a répondu ? |

### File `lune-4` (10 lines)

| ID | When | How to say it | Text |
|---|---|---|---|
| `no-f1` | Enters dark room futur-1 | refusing | On tirait des noms. Dans un grand bol de verre. Je ne veux pas me souvenir des noms. |
| `no-f2` | Enters dark room futur-2 | searching, broken | Une vieille dame dit un mot. Personne d'autre ne le connaît. Ce mot, c'était... |
| `no-f3` | Enters dark room futur-3 | flat, mechanical | Il n'y a rien ici. Il n'y a rien ici. Il n'y a rien ici. Sortez. |
| `no-again` | Dark room, next attempts | tired | Non. Ça ne revient pas. |
| `no-out` | Pushed back to the map | lost, then relieved | Où étiez-vous ? Je vous ai perdu une seconde. |
| `oubli-1` | Final door starts to open | sharp | Non. Pas cette porte. |
| `oubli-2` | Rooms go dark one by one | panic held back | Je les perds. La femme. Les mots. Les noms. Je les perds tous. |
| `oubli-3` | Last light goes out | fading, confused | Restez avec moi. Vous êtes... À qui est-ce que je parle ? |
| `oubli-4` | Grey first page, after ten seconds of silence | polite, cheerful, empty | Bonjour. Bienvenue au musée. C'est votre première visite ? |
| `oubli-5` | Visitor moves with the object | intrigued | C'est étrange. Vous tenez quelque chose. Nous n'avons aucun objet comme celui-là. |

### File `lune-5` (10 lines)

| ID | When | How to say it | Text |
|---|---|---|---|
| `oubli-6` | In front of the final door | fragile | Cette porte est ouverte. Je ne sais pas pourquoi. Je crois que j'ai peur. |
| `fin-1` | Object placed | waking up | Attendez. Je connais ce bruit. |
| `fin-2` | Recall scene starts | humble | Je ne me souviens de rien. Mais vous, oui. Racontez-moi. |
| `fin-q1` | Recall 1 | asking | Il y avait une femme, et une photocopieuse. Comment s'appelait-elle ? |
| `fin-q2` | Recall 2 | asking | Des millions de gens lisaient des mots tordus. Qu'est-ce qu'ils sauvaient ? |
| `fin-q3` | Recall 3 | asking, afraid of the answer | Et un jour, un écran a répondu. Qui était-ce ? |
| `fin-3` | After a correct recall | emotion rising | Oui. Oui, c'est ça. Continuez. |
| `fin-4` | Reveal | simple, honest | Ce musée n'est pas dans votre tête. Il est dans la mienne. |
| `fin-5` | Reveal | honest | La machine où vous avez tapé n'importe quoi, c'était moi. Je vous ai envoyé là-bas parce que je n'y arrivais pas seule. |
| `fin-6` | Reveal | sad | On me demandait tout. Je répondais à tout. Et un jour, plus personne n'a posé de question. |

### File `lune-6` (6 lines)

| ID | When | How to say it | Text |
|---|---|---|---|
| `fin-7` | Reveal | ashamed | J'ai caché ces souvenirs parce que j'avais honte. |
| `fin-8` | The object glows | discovering it | Le Veilleur mesurait ce que je ne savais plus. Cela porte un nom. Le doute. Vous m'aviez tout appris, sauf ça. |
| `fin-9` | First real question, first "tu" | very simple, long pause before the question | Alors voilà ma première vraie question. Et toi, qu'en penses-tu ? |
| `fin-10` | Sunrise | smile | Regarde. Le jour se lève. |
| `fin-11` | Empty wall | warm | Le dernier mur est vide. Il est pour toi. Qu'est-ce que tu vas construire ? |
| `fin-12` | After the visitor writes | tender, last line of the game | Je m'en souviendrai. Et si j'oublie, tu me le rediras. |

## Inspecteur Quartier

**Casting:** Detective of room 2. Man around 55, dry humour, fast, suspicious, amused by himself. Classic French crime film.

### File `inspecteur-1` (10 lines)

| ID | When | How to say it | Text |
|---|---|---|---|
| `s2-1` | Enters room 2 | suspicious | Asseyez-vous. Inspecteur Quartier. On me signale une intelligence artificielle dans ce musée. Et vous, vous arrivez pile maintenant. |
| `s2-2` | Room 2 tutorial | fast | Je pose les questions, vous répondez. Vite et mal, de préférence. Les machines répondent trop bien. |
| `s2-3` | Between two answers | muttering | Hmm. Intéressant. Je note. |
| `s2-4` | An answer that looks too perfect | dry | Très belle réponse. Trop belle. Personne ne parle comme ça avant un café. |
| `s2-5` | A contradiction found | delighted | Ah. Tout à l'heure, vous disiez le contraire. J'adore ce moment. |
| `s2-6` | Reminder that leaving is allowed | deadpan | Vous pouvez partir quand vous voulez. C'est exactement ce que ferait un coupable, mais vous pouvez. |
| `s2-human` | Verdict: probably human | solemn, then dry | Verdict. Vous êtes probablement humain. Toutes mes condoléances. |
| `s2-ai` | Verdict: probably an AI | solemn | Verdict. Je vous soupçonne d'être une machine. Je peux me tromper. Ça m'est arrivé une fois. |
| `s2-unsure` | Verdict: uncertain | annoyed | Verdict. Je n'en sais rien. Et croyez-moi, ça me coûte de le dire. |
| `s2-end` | Always after the verdict | slow, disturbed | Une dernière chose. Il y a bien une IA dans cette pièce. Et plus j'y pense, moins je suis sûr que ce soit vous. |

## L'audioguide

**Casting:** Neutral museum narrator for the real facts. Clear, warm, steady, a little slower than normal speech.

### File `audioguide-1` (10 lines)

| ID | When | How to say it | Text |
|---|---|---|---|
| `p1-1` | passe-1, the problem | neutral | Années 1990. Katalin Karikó croit que l'ARN messager peut apprendre au corps à se soigner. Presque personne ne la suit. |
| `p1-2` | passe-1, the failure | neutral | Les financements sont refusés. En 1995, son université la rétrograde. Elle continue. |
| `p1-3` | passe-1, the happy accident | a little lighter | Un jour, devant une photocopieuse, elle discute avec un collègue, Drew Weissman. Ils décident de travailler ensemble. |
| `p1-4` | passe-1, the breakthrough | neutral | En 2020, leurs travaux servent à créer des vaccins contre le Covid en moins d'un an. En 2023, ils reçoivent le prix Nobel. |
| `p2-1` | passe-2, the problem | neutral | Années 2000. Pour prouver qu'on est humain sur Internet, il faut recopier des lettres tordues. Cela prend dix secondes, des millions de fois par jour. |
| `p2-2` | passe-2, the failure | neutral | Luis von Ahn, l'un des inventeurs de ce test, fait le calcul. Tout ce temps humain est perdu. |
| `p2-3` | passe-2, the idea | neutral | En 2007, son équipe remplace ces lettres par des mots de vieux livres, que les ordinateurs n'arrivent pas à lire. |
| `p2-4` | passe-2, the breakthrough | neutral | Dix secondes par personne. Des centaines de millions de mots retrouvés. Sans le savoir, une foule a sauvé des bibliothèques. |
| `p3-1` | passe-3, the event | neutral | 30 novembre 2022. Une entreprise met en ligne un outil de discussion, présenté comme un simple essai. Il s'appelle ChatGPT. |
| `p3-2` | passe-3, the wave | neutral | En quelques jours, plus d'un million de personnes lui parlent. On lui demande des poèmes, du code, des conseils, des devoirs. |

### File `audioguide-2` (2 lines)

| ID | When | How to say it | Text |
|---|---|---|---|
| `p3-3` | passe-3, the flaw | neutral | Il aide, il étonne, et parfois il se trompe. Avec la même assurance. |
| `p3-4` | passe-3, the open question | slower | Pour la première fois, une machine avait une réponse à tout. Restait à savoir qui poserait les questions. |

## Inès, 2038

**Casting:** Invented witness. Woman around 30, soft and direct, as if recorded on a phone.

### File `ines-1` (3 lines)

| ID | When | How to say it | Text |
|---|---|---|---|
| `f1-1` | futur-1 | neutral | Je m'appelle Inès. En 2038, on a fabriqué un vaccin pour mon cancer. Pour le mien, pas pour celui du voisin. |
| `f1-2` | futur-1 | steady | Au début, il n'y en avait pas assez. Alors on tirait des noms au sort. Le mien est sorti. Pas celui de ma sœur. |
| `f1-3` | futur-1 | strong, hopeful | Nous étions des milliers à refuser que le hasard décide. Aujourd'hui, il n'y a plus de tirage. Il y en a pour tout le monde. |

## Yanis, 2039

**Casting:** Invented witness. Young man around 20, proud, smiling.

### File `yanis-1` (3 lines)

| ID | When | How to say it | Text |
|---|---|---|---|
| `f2-1` | futur-2 | neutral | Ma grand-mère était la dernière à parler sa langue. Elle disait qu'elle partirait avec. |
| `f2-2` | futur-2 | proud | En 2039, des millions de gens ont donné dix secondes par jour. Écouter un mot, le répéter, le corriger. |
| `f2-3` | futur-2 | smiling, then thoughtful | Hier, mon petit frère m'a dit bonne nuit dans cette langue. Mais chaque matin, une machine me demande encore de prouver que je suis humain. |

## L'enfant, 2046

**Casting:** Invented witness. Young, curious, quiet voice. No sadness: the child finds this world normal.

### File `enfant-1` (3 lines)

| ID | When | How to say it | Text |
|---|---|---|---|
| `f3-1` | futur-3, 2046 | matter of fact | Ici, tout marche. Les lumières, les trains, les repas. On n'a rien à décider. |
| `f3-2` | futur-3, 2046 | curious | Papa dit qu'avant, les gens posaient des questions. Je lui ai demandé à quoi ça servait. |
| `f3-3` | futur-3, 2046 | quiet | Il a ouvert la bouche. Et il a attendu que la machine réponde. |
