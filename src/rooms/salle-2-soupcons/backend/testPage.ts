export const TEST_HTML = `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Test Backend · Inspecteur Turing-46</title>
  <style>
    :root {
      --bg: #070d18;
      --card: #0e1726;
      --border: #2a3950;
      --text: #e6e4df;
      --muted: #9aa7ba;
      --amber: #ffb95a;
      --brass: #c4a36d;
      --red: #d9534f;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: system-ui, -apple-system, sans-serif;
      background: var(--bg);
      color: var(--text);
      padding: 1.5rem 1rem 3rem;
      line-height: 1.5;
    }
    .wrap {
      max-width: 720px;
      margin: 0 auto;
      background: var(--card);
      border: 1px solid var(--border);
      border-top: 3px solid var(--brass);
      border-radius: 6px;
      padding: 1.25rem;
      display: grid;
      gap: 1rem;
    }
    .head {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: .6rem;
      border-bottom: 1px solid var(--border);
      padding-bottom: .75rem;
    }
    h1 { margin: 0; font-size: 1.3rem; color: var(--amber); }
    .badge {
      font-size: .78rem;
      text-transform: uppercase;
      letter-spacing: .06em;
      padding: .2rem .55rem;
      border: 1px solid var(--brass);
      color: var(--brass);
      border-radius: 3px;
    }
    .row { display: flex; flex-wrap: wrap; gap: .5rem; align-items: center; }
    button {
      cursor: pointer;
      padding: .55rem .95rem;
      border-radius: 4px;
      border: 1px solid var(--brass);
      background: transparent;
      color: var(--text);
      font: inherit;
    }
    button:hover:not(:disabled) { background: #ffffff12; }
    button:disabled { opacity: .45; cursor: not-allowed; }
    button.primary { background: var(--amber); border-color: var(--amber); color: #1a1103; font-weight: 700; }
    button.danger { border-color: #7c3b3b; color: #f2b4b4; }
    button.selected { border-color: var(--amber); background: #ffb95a33; color: var(--amber); font-weight: 700; }
    button.matched { border-color: #4caf50; background: #4caf5026; color: #b7f0b9; font-weight: 700; }
    select, textarea {
      width: 100%;
      background: var(--bg);
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: 4px;
      padding: .6rem;
      font: inherit;
    }
    .meter-track {
      height: 10px;
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: 3px;
      overflow: hidden;
    }
    .meter-fill {
      height: 100%;
      background: var(--amber);
      transition: width .25s ease;
    }
    .meter-fill.high { background: var(--red); }
    .bubble {
      background: var(--bg);
      border-left: 3px solid var(--amber);
      padding: .7rem .85rem;
      border-radius: 3px;
    }
    .hint {
      border: 1px dashed var(--brass);
      padding: .55rem .75rem;
      color: var(--amber);
      font-size: .9rem;
      border-radius: 4px;
    }
    .quiz-grid { display: grid; gap: .45rem; }
    .quiz-grid button { text-align: left; }
    .journal-wrap {
      position: relative;
    }
    .journal-box {
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: 4px;
      padding: .85rem;
      display: grid;
      gap: .65rem;
      max-height: 360px;
      overflow: auto;
      user-select: none;
      -webkit-user-select: none;
      -webkit-touch-callout: none;
      transition: filter .12s ease;
    }
    .journal-box.shielded {
      filter: blur(18px) brightness(0.2);
      pointer-events: none;
    }
    .journal-watermark {
      position: absolute;
      inset: 0;
      pointer-events: none;
      user-select: none;
      overflow: hidden;
      opacity: 0.08;
      display: grid;
      place-items: center;
      font-weight: 800;
      font-size: 1.05rem;
      letter-spacing: .16em;
      transform: rotate(-16deg);
      color: var(--amber);
      text-align: center;
    }
    .journal-shield-overlay {
      position: absolute;
      inset: 0;
      background: rgba(7, 13, 24, 0.94);
      border: 1px solid var(--red);
      border-radius: 4px;
      display: grid;
      place-items: center;
      text-align: center;
      padding: 1rem;
      z-index: 5;
      gap: .6rem;
      align-content: center;
    }
    .journal-alert {
      font-size: .84rem;
      color: #f6a1a1;
      border: 1px solid #7c3b3b;
      background: #5c1f1b44;
      padding: .4rem .6rem;
      border-radius: 3px;
    }
    @media print {
      #screen-journal, #journal-list, .journal-box {
        display: none !important;
      }
      body::after {
        content: "IMPRESSION INTERDITE PAR L'INSPECTEUR TURING-46 (FORMULAIRE 46-B).";
        color: #000;
        font-size: 18pt;
      }
    }
    .entry {
      border-left: 3px solid var(--brass);
      padding-left: .65rem;
    }
    .entry.active { border-left-color: var(--amber); }
    .muted { color: var(--muted); font-size: .86rem; }
    .stamp {
      display: inline-block;
      border: 2px solid var(--amber);
      padding: .35rem .8rem;
      font-weight: 800;
      letter-spacing: .06em;
      width: fit-content;
    }
    .stamp.ai { border-color: var(--red); color: #f6a1a1; background: #5c1f1b55; }
    .stamp.human { background: var(--amber); color: #1a1103; }
    .hidden { display: none !important; }
  </style>
</head>
<body>
  <main class="wrap">
    <div class="head">
      <div>
        <h1>Test Backend · Inspecteur Turing-46</h1>
        <span class="muted">Interface simple de test branchée sur /api/salle-2/*</span>
      </div>
      <div class="row">
        <button id="btn-journal" class="hidden" type="button">Consulter le Journal</button>
        <button id="btn-quit" class="danger hidden" type="button">Quitter l’interrogatoire</button>
      </div>
    </div>

    <section id="screen-start">
      <p>Choisissez un niveau et démarrez une partie en 6 tours pour tester le backend Node.js :</p>
      <div class="row">
        <label for="level-select">Niveau :</label>
        <select id="level-select" style="width:auto">
          <option value="facile">Facile (avec indices)</option>
          <option value="moyen" selected>Moyen</option>
          <option value="difficile">Difficile (paranoïaque)</option>
        </select>
        <button id="btn-start" class="primary" type="button">Démarrer l’interrogatoire</button>
      </div>
    </section>

    <section id="screen-journal" class="hidden" style="display:grid;gap:.6rem">
      <div class="row" style="justify-content:space-between">
        <strong>Journal des Archives du Musée (2006–2046)</strong>
        <button id="btn-close-journal" class="primary" type="button">Revenir aux questions</button>
      </div>
      <div class="muted">Archives protégées : copie, sélection, impression et captures surveillées.</div>
      <div id="journal-alert" class="journal-alert hidden"></div>
      <div class="journal-wrap">
        <div id="journal-list" class="journal-box"></div>
        <div class="journal-watermark" aria-hidden="true">ARCHIVES TURING-46 · COPIE & CAPTURE INTERDITES</div>
        <div id="journal-shield" class="journal-shield-overlay hidden">
          <strong style="color:#f6a1a1">Archives masquées (Formulaire 46-B)</strong>
          <span class="muted">Perte de focus ou tentative de capture détectée. L’Inspecteur a noté l’incident.</span>
          <button id="btn-unshield" class="primary" type="button">Reprendre la lecture</button>
        </div>
      </div>
    </section>

    <section id="screen-game" class="hidden" style="display:grid;gap:.85rem">
      <div class="row" style="justify-content:space-between">
        <span id="turn-badge" class="badge">Niveau 1 · Tour 1/6</span>
        <span id="suspicion-label">Soupçon IA : <strong>50 %</strong></span>
      </div>
      <div class="meter-track"><div id="suspicion-bar" class="meter-fill" style="width:50%"></div></div>

      <div id="reply-box" class="bubble hidden">
        <strong style="color:var(--amber);font-size:.8rem">INSPECTEUR TURING-46</strong>
        <div id="reply-text"></div>
        <div id="reply-reason" class="muted"></div>
      </div>

      <p id="question-text" style="font-size:1.06rem;margin:0"></p>
      <div id="hint-box" class="hint hidden"></div>
      <div id="quiz-box" class="quiz-grid hidden"></div>
      <div id="mini-game-box" class="hidden" style="display:grid;gap:.55rem;background:var(--bg);border:1px solid var(--border);border-left:3px solid var(--brass);padding:.75rem;border-radius:4px"></div>

      <form id="answer-form" style="display:grid;gap:.5rem">
        <textarea id="answer-input" rows="3" maxlength="400" placeholder="Tapez votre réponse ici (ou collez une réponse d'IA pour tester la détection)..."></textarea>
        <div class="row" style="justify-content:space-between">
          <span class="muted">Télémétrie secrète active (durée + copier-coller).</span>
          <button id="btn-submit" class="primary" type="submit">Envoyer</button>
        </div>
      </form>
    </section>

    <section id="screen-verdict" class="hidden" style="display:grid;gap:.8rem">
      <div id="verdict-stamp" class="stamp">VERDICT</div>
      <div id="verdict-score" style="font-weight:700"></div>
      <p id="verdict-summary" style="margin:0"></p>
      <div>
        <strong>3 indices du dossier :</strong>
        <ul id="verdict-reasons" style="margin:.3rem 0"></ul>
      </div>
      <div id="verdict-doubt" class="bubble"></div>
      <div class="row">
        <span class="muted">Confession test jury :</span>
        <button id="btn-confess-human" type="button">J’ai répondu moi-même</button>
        <button id="btn-confess-ai" type="button">J’ai utilisé une IA</button>
      </div>
      <p id="confession-reply" class="muted" style="color:var(--amber);margin:0"></p>
      <div class="row">
        <button id="btn-restart" class="primary" type="button">Rejouer (nouvelle session aléatoire)</button>
      </div>
    </section>

    <section id="screen-quit" class="hidden" style="display:grid;gap:.7rem">
      <strong>Interrogatoire quitté</strong>
      <p id="quit-line" class="bubble" style="margin:0"></p>
      <div class="row">
        <button id="btn-quit-restart" class="primary" type="button">Nouvel interrogatoire</button>
      </div>
    </section>
  </main>

  <script>
    const state = {
      sessionId: null,
      quizOption: null,
      hasQuiz: false,
      journalOpen: false,
      shownAt: Date.now(),
      firstKeyAt: null,
      pasted: false,
      pasteCount: 0,
      pastedChars: 0,
      keystrokes: 0,
      journalTamperCount: 0,
    };

    const $ = (id) => document.getElementById(id);
    const showOnly = (ids) => {
      for (const sec of ['screen-start', 'screen-journal', 'screen-game', 'screen-verdict', 'screen-quit']) {
        $(sec).classList.toggle('hidden', !ids.includes(sec));
      }
    };

    function resetTelemetry() {
      state.shownAt = Date.now();
      state.firstKeyAt = null;
      state.pasted = false;
      state.pasteCount = 0;
      state.pastedChars = 0;
      state.keystrokes = 0;
      state.journalTamperCount = 0;
    }

    function flagJournalTamper(msg, shield) {
      if (!state.journalOpen) return;
      state.journalTamperCount += 1;
      const alertEl = $('journal-alert');
      alertEl.textContent = msg;
      alertEl.classList.remove('hidden');
      if (shield) {
        $('journal-list').classList.add('shielded');
        $('journal-shield').classList.remove('hidden');
      }
    }

    const journalSec = $('screen-journal');
    for (const evt of ['copy', 'cut', 'selectstart', 'contextmenu', 'dragstart']) {
      journalSec.addEventListener(evt, (e) => {
        e.preventDefault();
        flagJournalTamper('Copie et sélection interdites dans le Journal du Musée.', false);
      });
    }

    window.addEventListener('keydown', (e) => {
      if (!state.journalOpen) return;
      const key = (e.key || '').toLowerCase();
      const mod = e.ctrlKey || e.metaKey;
      if (key === 'printscreen' || (e.shiftKey && mod && ['3', '4', '5', 's'].includes(key))) {
        e.preventDefault();
        flagJournalTamper('Capture d’écran détectée : archives masquées.', true);
        return;
      }
      if (mod && ['c', 'x', 'a', 'p', 's', 'u'].includes(key)) {
        e.preventDefault();
        flagJournalTamper('Raccourci bloqué dans le Journal (Formulaire 46-B).', key === 'p');
      }
    });

    window.addEventListener('keyup', (e) => {
      if (!state.journalOpen) return;
      if ((e.key || '').toLowerCase() === 'printscreen') {
        flagJournalTamper('Touche Impr.Écran interceptée : archives masquées.', true);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText('Copie interdite par Turing-46.').catch(() => {});
        }
      }
    });

    window.addEventListener('blur', () => {
      if (state.journalOpen) {
        flagJournalTamper('Fenêtre quittée pendant la lecture du Journal : bouclier activé.', true);
      }
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && state.journalOpen) {
        flagJournalTamper('Changement d’onglet détecté pendant la lecture du Journal.', true);
      }
    });

    $('btn-unshield').onclick = () => {
      $('journal-list').classList.remove('shielded');
      $('journal-shield').classList.add('hidden');
    };

    function updateSuspicion(val) {
      $('suspicion-label').innerHTML = 'Soupçon IA : <strong>' + val + ' %</strong>';
      const bar = $('suspicion-bar');
      bar.style.width = val + '%';
      bar.classList.toggle('high', val >= 60);
    }

    function renderMiniGame(game) {
      const box = $('mini-game-box');
      box.innerHTML = '';
      if (!game) {
        box.classList.add('hidden');
        $('answer-form').classList.remove('hidden');
        return;
      }
      box.classList.remove('hidden');

      if (game.type === 'mot-interdit') {
        $('answer-form').classList.remove('hidden');
        const info = document.createElement('div');
        info.className = 'muted';
        info.textContent = 'Mots interdits : ' + game.forbiddenWords.slice(0, 3).join(' · ');
        box.appendChild(info);
        state.activeGame = game;
        return;
      }

      if (game.type === 'recopie') {
        $('answer-form').classList.remove('hidden');
        const target = document.createElement('div');
        target.className = 'bubble';
        target.style.fontFamily = 'monospace';
        target.style.userSelect = 'none';
        target.textContent = game.targetText;
        box.appendChild(target);
        state.activeGame = game;
        return;
      }

      if (game.type === 'mot-3s') {
        $('answer-form').classList.remove('hidden');
        const info = document.createElement('div');
        info.className = 'muted';
        info.textContent = game.promptLabel + ' — un seul mot, vite !';
        box.appendChild(info);
        state.activeGame = game;
        return;
      }

      $('answer-form').classList.add('hidden');
      state.activeGame = game;

      if (game.type === 'blitz-vf') {
        let i = 0; let err = 0; const rts = []; let cardAt = Date.now(); const startAt = Date.now();
        const head = document.createElement('div'); const stmt = document.createElement('p'); stmt.style.margin = '0';
        const row = document.createElement('div'); row.className = 'row';
        const bT = document.createElement('button'); bT.type = 'button'; bT.className = 'primary'; bT.textContent = 'Vrai';
        const bF = document.createElement('button'); bF.type = 'button'; bF.textContent = 'Faux';
        const drawCard = () => { head.textContent = 'Affirmation ' + (i + 1) + '/' + game.statements.length; stmt.textContent = game.statements[i].text; cardAt = Date.now(); };
        const pick = (val) => {
          rts.push(Math.max(20, Date.now() - cardAt));
          if (game.statements[i].truth !== val) err++;
          i++;
          if (i >= game.statements.length) {
            const ms = Date.now() - startAt;
            submitToApi('Blitz : ' + (game.statements.length - err) + '/' + game.statements.length, { ms, pasted: false, keystrokes: rts.length, gameType: 'blitz-vf', gameMs: ms, reactionTimesMs: rts, gameErrors: err });
          } else drawCard();
        };
        bT.onclick = () => pick(true); bF.onclick = () => pick(false);
        row.append(bT, bF); box.append(head, stmt, row); drawCard();
      } else if (game.type === 'pile-ou-face') {
        const seq = []; const rts = []; let lastAt = Date.now(); const startAt = Date.now();
        const head = document.createElement('div'); head.textContent = 'Lancer 1/' + game.rounds;
        const row = document.createElement('div'); row.className = 'row';
        const mk = (side) => {
          const b = document.createElement('button'); b.type = 'button'; b.textContent = side;
          b.onclick = () => {
            rts.push(Math.max(20, Date.now() - lastAt)); lastAt = Date.now(); seq.push(side);
            if (seq.length >= game.rounds) {
              const ms = Date.now() - startAt;
              submitToApi('Séquence Pile/Face : ' + seq.join(' - '), { ms, pasted: false, keystrokes: seq.length, gameType: 'pile-ou-face', gameMs: ms, reactionTimesMs: rts, gameMeta: { coinSequence: seq } });
            } else head.textContent = 'Lancer ' + (seq.length + 1) + '/' + game.rounds + ' (' + seq.join(' · ') + ')';
          };
          return b;
        };
        row.append(mk('Pile'), mk('Face')); box.append(head, row);
      } else if (game.type === 'humain-ou-ia') {
        const startAt = Date.now();
        const mk = (id, txt) => {
          const b = document.createElement('button'); b.type = 'button'; b.style.textAlign = 'left'; b.textContent = 'Témoin ' + id + ' : ' + txt;
          b.onclick = () => {
            const ms = Math.max(80, Date.now() - startAt);
            submitToApi(id + ' est l’humain.', { ms, pasted: false, keystrokes: 1, gameType: 'humain-ou-ia', gameMs: ms, gameMeta: { humanOrAiPick: id } });
          };
          return b;
        };
        box.append(mk('A', game.optionA), mk('B', game.optionB));
      } else if (game.type === 'reflexe') {
        let round = 0; const rts = []; const startAt = Date.now(); let shownAt = 0;
        const head = document.createElement('div'); const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'primary'; btn.textContent = 'Attendez...'; btn.disabled = true;
        const nextRound = () => {
          head.textContent = 'Essai ' + (round + 1) + '/' + game.rounds; btn.textContent = 'Attendez le signal...'; btn.disabled = true;
          setTimeout(() => { shownAt = Date.now(); btn.textContent = 'Tamponner maintenant'; btn.disabled = false; }, 650 + Math.floor(Math.random() * 1000));
        };
        btn.onclick = () => {
          rts.push(Math.max(20, Date.now() - shownAt)); round++;
          if (round >= game.rounds) {
            const ms = Date.now() - startAt;
            submitToApi('Réflexes : ' + rts.join(' ms, ') + ' ms', { ms, pasted: false, keystrokes: rts.length, gameType: 'reflexe', gameMs: ms, reactionTimesMs: rts });
          } else nextRound();
        };
        box.append(head, btn); nextRound();
      } else if (game.type === 'anagramme' || game.type === 'devinette' || game.type === 'cesar') {
        $('answer-form').classList.remove('hidden');
        const info = document.createElement('div');
        info.className = 'bubble';
        info.textContent = game.type === 'anagramme' ? 'Lettres : ' + game.scrambled : game.type === 'cesar' ? 'Code : ' + game.encoded : game.riddles.join(' / ');
        box.appendChild(info);
      } else if (game.type === 'pendu') {
        const startAt = Date.now(); const guessed = []; const wrong = []; const wordEl = document.createElement('div');
        wordEl.style.fontFamily = 'monospace'; wordEl.style.fontSize = '1.2rem';
        const statusEl = document.createElement('div'); statusEl.className = 'muted';
        const grid = document.createElement('div'); grid.className = 'row';
        const draw = () => { wordEl.textContent = game.word.split('').map((c) => (guessed.includes(c) ? c : '_')).join(' '); statusEl.textContent = 'Erreurs : ' + wrong.length + '/' + game.maxMistakes; };
        'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach((ch) => {
          const b = document.createElement('button'); b.type = 'button'; b.textContent = ch; b.style.padding = '.25rem .45rem';
          b.onclick = () => {
            b.disabled = true;
            if (game.word.includes(ch)) guessed.push(ch); else wrong.push(ch);
            draw();
            const won = game.word.split('').every((c) => guessed.includes(c));
            if (won || wrong.length >= game.maxMistakes) {
              const ms = Date.now() - startAt;
              submitToApi(won ? game.word : 'Pendu raté', { ms, pasted: false, keystrokes: guessed.length + wrong.length, puzzleType: 'pendu', attempts: guessed.length + wrong.length, wrongLetters: wrong, solved: won, totalMs: ms });
            }
          };
          grid.appendChild(b);
        });
        box.append(wordEl, statusEl, grid); draw();
      } else if (game.type === 'ordre') {
        const startAt = Date.now(); const list = game.items.slice(); const ul = document.createElement('div'); ul.style.display = 'grid'; ul.style.gap = '.3rem';
        const draw = () => {
          ul.innerHTML = '';
          list.forEach((it, idx) => {
            const row = document.createElement('div'); row.className = 'row'; row.style.justifyContent = 'space-between';
            const span = document.createElement('span'); span.textContent = it.label;
            const up = document.createElement('button'); up.type = 'button'; up.textContent = 'Monter'; up.disabled = idx === 0;
            up.onclick = () => { const t = list[idx - 1]; list[idx - 1] = list[idx]; list[idx] = t; draw(); };
            row.append(span, up); ul.appendChild(row);
          });
        };
        const okBtn = document.createElement('button'); okBtn.type = 'button'; okBtn.className = 'primary'; okBtn.textContent = 'Valider l’ordre';
        okBtn.onclick = () => { const ms = Date.now() - startAt; const ok = list.every((it, idx) => idx === 0 || list[idx - 1].year <= it.year); submitToApi('Ordre : ' + list.map((i) => i.year).join(' -> '), { ms, pasted: false, keystrokes: 1, puzzleType: 'ordre', attempts: 1, solved: ok, totalMs: ms }); };
        box.append(ul, okBtn); draw();
      } else if (game.type === 'qui-suis-je') {
        const startAt = Date.now(); let rev = 1; const cluesDiv = document.createElement('div'); const more = document.createElement('button'); more.type = 'button'; more.textContent = 'Indice suivant';
        const drawClues = () => { cluesDiv.innerHTML = game.clues.slice(0, rev).map((c, i) => '<p style="margin:.2rem 0">Indice ' + (i + 1) + ' : ' + c + '</p>').join(''); more.disabled = rev >= game.clues.length; };
        more.onclick = () => { rev++; drawClues(); };
        const ch = document.createElement('div'); ch.className = 'quiz-grid';
        game.choices.forEach((c) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = c.label; b.onclick = () => { const ms = Date.now() - startAt; submitToApi(c.label, { ms, pasted: false, keystrokes: 1, puzzleType: 'qui-suis-je', attempts: 1, hintsUsed: rev - 1, solved: c.id === game.answerId, totalMs: ms }); }; ch.appendChild(b); });
        box.append(cluesDiv, more, ch); drawClues();
      } else if (game.type === 'mastermind') {
        const startAt = Date.now(); let tries = 0; const log = document.createElement('div'); const inp = document.createElement('input'); inp.maxLength = 3; inp.placeholder = '3 chiffres';
        const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'primary'; btn.textContent = 'Tester';
        btn.onclick = () => {
          const g = inp.value.replace(/[^0-9]/g, '').slice(0, 3); if (g.length !== 3) return; tries++;
          let ex = 0; let mp = 0; for (let i = 0; i < 3; i++) { if (g[i] === game.code[i]) ex++; else if (game.code.includes(g[i])) mp++; }
          log.innerHTML += '<div><strong>' + g + '</strong> : ' + ex + ' bien placé(s), ' + mp + ' mal placé(s)</div>'; inp.value = '';
          if (g === game.code || tries >= game.maxAttempts) { const ms = Date.now() - startAt; submitToApi('Code : ' + g, { ms, pasted: false, keystrokes: tries * 3, puzzleType: 'mastermind', attempts: tries, solved: g === game.code, totalMs: ms }); }
        };
        box.append(log, inp, btn);
      } else if (game.type === 'paires') {
        const startAt = Date.now(); let sel = null; const done = []; const status = document.createElement('div'); status.textContent = 'Reliez les 4 paires (cliquez à gauche puis à droite)';
        const grid = document.createElement('div'); grid.className = 'row';
        const leftCol = document.createElement('div'); leftCol.style.display = 'grid'; leftCol.style.gap = '.3rem';
        const rightCol = document.createElement('div'); rightCol.style.display = 'grid'; rightCol.style.gap = '.3rem';
        const leftBtns = {};
        game.pairs.forEach((p) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.textContent = p.left;
          leftBtns[p.id] = b;
          b.onclick = () => {
            if (done.includes(p.id)) return;
            sel = p.id;
            Object.values(leftBtns).forEach((btn) => btn.classList.remove('selected'));
            b.classList.add('selected');
            status.textContent = 'Sélectionné : ' + p.left + ' — choisissez sa paire à droite.';
          };
          leftCol.appendChild(b);
        });
        game.pairs.slice().reverse().forEach((p) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.textContent = p.right;
          b.onclick = () => {
            if (!sel) {
              status.textContent = 'Choisissez d’abord un élément à gauche.';
              return;
            }
            if (sel === p.id && !done.includes(p.id)) {
              done.push(p.id);
              const lb = leftBtns[p.id];
              lb.classList.remove('selected');
              lb.classList.add('matched');
              lb.disabled = true;
              b.classList.add('matched');
              b.disabled = true;
              sel = null;
              status.textContent = 'Paires : ' + done.length + '/' + game.pairs.length;
              if (done.length >= game.pairs.length) {
                const ms = Date.now() - startAt;
                submitToApi('4 paires reliées', { ms, pasted: false, keystrokes: done.length * 2, puzzleType: 'paires', attempts: done.length, solved: true, totalMs: ms });
              }
            } else {
              sel = null;
              Object.values(leftBtns).forEach((btn) => btn.classList.remove('selected'));
              status.textContent = 'Raté, réessayez.';
            }
          };
          rightCol.appendChild(b);
        });
        grid.append(leftCol, rightCol); box.append(status, grid);
      }
    }

    function renderTurnUI(opts) {
      $('turn-badge').textContent = opts.levelTitle + ' · Tour ' + opts.turn + '/6';
      $('question-text').textContent = opts.question;
      updateSuspicion(opts.suspicion);

      if (opts.reply) {
        $('reply-box').classList.remove('hidden');
        $('reply-text').textContent = opts.reply;
        $('reply-reason').textContent = opts.reason ? 'Indice : ' + opts.reason : '';
      } else {
        $('reply-box').classList.add('hidden');
      }

      if (opts.easyHint) {
        $('hint-box').classList.remove('hidden');
        $('hint-box').textContent = opts.easyHint;
      } else {
        $('hint-box').classList.add('hidden');
      }

      const quizBox = $('quiz-box');
      quizBox.innerHTML = '';
      state.quizOption = null;
      state.hasQuiz = Array.isArray(opts.quizOptions) && opts.quizOptions.length > 0;
      quizBox.classList.toggle('hidden', !state.hasQuiz);
      if (state.hasQuiz) {
        for (const o of opts.quizOptions) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.textContent = o.label;
          btn.onclick = () => {
            state.quizOption = o.id;
            for (const b of quizBox.querySelectorAll('button')) b.classList.remove('selected');
            btn.classList.add('selected');
          };
          quizBox.appendChild(btn);
        }
      }

      $('answer-input').value = '';
      resetTelemetry();
      renderMiniGame(opts.game || null);
      showOnly(['screen-game']);
    }

    $('answer-input').addEventListener('paste', (e) => {
      const txt = (e.clipboardData && e.clipboardData.getData('text')) || '';
      state.pasted = true;
      state.pasteCount += 1;
      state.pastedChars += txt.length;
      if (state.firstKeyAt === null) state.firstKeyAt = Date.now();
    });

    $('answer-input').addEventListener('input', (e) => {
      if (state.firstKeyAt === null && e.target.value.length > 0) state.firstKeyAt = Date.now();
      state.keystrokes += 1;
    });

    async function startGame() {
      const level = $('level-select').value;
      const res = await fetch('/api/salle-2/start', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ level }),
      });
      const data = await res.json();
      state.sessionId = data.sessionId;
      state.journalOpen = false;
      $('btn-journal').classList.remove('hidden');
      $('btn-quit').classList.remove('hidden');
      $('confession-reply').textContent = '';
      renderTurnUI({
        levelTitle: data.levelTitle,
        turn: data.turn,
        question: data.question,
        suspicion: data.suspicion,
        reply: data.openingLine,
        reason: '',
        easyHint: data.easyHint,
        quizOptions: data.quizOptions,
        game: data.game,
      });
    }

    $('btn-start').onclick = startGame;
    $('btn-restart').onclick = startGame;
    $('btn-quit-restart').onclick = startGame;

    $('btn-journal').onclick = async () => {
      if (state.journalOpen) {
        state.journalOpen = false;
        showOnly(['screen-game']);
        return;
      }
      const res = await fetch('/api/salle-2/journal?sessionId=' + encodeURIComponent(state.sessionId || ''));
      const data = await res.json();
      const list = $('journal-list');
      list.innerHTML = '';
      for (const ev of data.events) {
        const div = document.createElement('div');
        div.className = 'entry' + (ev.id === data.highlightedEventId ? ' active' : '');
        div.innerHTML = '<strong>[' + ev.year + '] ' + ev.title + '</strong>' +
          (ev.id === data.highlightedEventId ? ' <span class="badge">Archive liée</span>' : '') +
          '<p style="margin:.25rem 0">' + ev.summary + '</p>' +
          '<p class="muted" style="margin:0">' + ev.futureNote + '</p>';
        list.appendChild(div);
      }
      state.journalOpen = true;
      $('journal-alert').classList.add('hidden');
      $('journal-list').classList.remove('shielded');
      $('journal-shield').classList.add('hidden');
      showOnly(['screen-journal']);
    };

    $('btn-close-journal').onclick = () => {
      state.journalOpen = false;
      $('journal-list').classList.remove('shielded');
      $('journal-shield').classList.add('hidden');
      showOnly(['screen-game']);
    };

    $('btn-quit').onclick = async () => {
      const res = await fetch('/api/salle-2/quit', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ sessionId: state.sessionId || '' }),
      });
      const data = await res.json();
      $('btn-journal').classList.add('hidden');
      $('btn-quit').classList.add('hidden');
      $('quit-line').textContent = data.farewellLine;
      showOnly(['screen-quit']);
    };

    async function submitToApi(answer, telemetry) {
      $('btn-submit').disabled = true;
      try {
        const res = await fetch('/api/salle-2/answer', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            sessionId: state.sessionId,
            answer,
            quizOption: state.quizOption || undefined,
            telemetry: Object.assign({}, telemetry, { journalTamperCount: state.journalTamperCount }),
          }),
        });
        const data = await res.json();
        if (!res.ok) return alert(data.error || 'Erreur');

        if (data.status === 'completed' && data.verdict) {
          $('btn-journal').classList.add('hidden');
          const stamp = $('verdict-stamp');
          stamp.textContent = data.verdict.verdictLabel;
          stamp.className = 'stamp ' + (data.verdict.kind === 'ai' ? 'ai' : data.verdict.kind === 'human' ? 'human' : '');
          $('verdict-score').textContent = 'Score de soupçon IA : ' + data.verdict.percent + ' %';
          $('verdict-summary').textContent = data.verdict.forensicSummary;
          const ul = $('verdict-reasons');
          ul.innerHTML = '';
          for (const r of data.verdict.reasons) {
            const li = document.createElement('li');
            li.textContent = r;
            ul.appendChild(li);
          }
          $('verdict-doubt').textContent = 'Part de doute : ' + data.verdict.doubt;
          showOnly(['screen-verdict']);
          return;
        }

        renderTurnUI({
          levelTitle: data.levelTitle,
          turn: data.nextTurn,
          question: data.nextQuestion,
          suspicion: data.suspicion,
          reply: data.reply,
          reason: data.reason,
          easyHint: data.easyHint,
          quizOptions: data.quizOptions,
          game: data.nextGame,
        });
      } finally {
        $('btn-submit').disabled = false;
      }
    }

    $('answer-form').onsubmit = async (e) => {
      e.preventDefault();
      const answer = $('answer-input').value.trim();
      if (!answer) return alert('Écrivez une réponse avant d’envoyer.');
      if (state.hasQuiz && !state.quizOption) return alert('Choisissez Option A, B ou C.');

      const origin = state.firstKeyAt ?? state.shownAt;
      const ms = Math.max(80, Date.now() - origin);
      const extra = {};
      if (state.activeGame && (state.activeGame.type === 'mot-interdit' || state.activeGame.type === 'mot-3s' || state.activeGame.type === 'recopie' || state.activeGame.type === 'anagramme' || state.activeGame.type === 'devinette' || state.activeGame.type === 'cesar')) {
        extra.gameType = state.activeGame.type;
        extra.gameMs = ms;
        if (state.activeGame.type === 'anagramme' || state.activeGame.type === 'devinette' || state.activeGame.type === 'cesar') {
          extra.puzzleType = state.activeGame.type;
          extra.attempts = 1;
          extra.totalMs = ms;
        }
      }
      await submitToApi(answer, Object.assign({
        ms,
        pasted: state.pasted,
        pasteCount: state.pasteCount,
        pastedChars: state.pastedChars,
        keystrokes: state.keystrokes,
      }, extra));
    };

    async function sendConfession(confession) {
      const res = await fetch('/api/salle-2/confess', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ sessionId: state.sessionId, confession }),
      });
      const data = await res.json();
      $('confession-reply').textContent = data.reply || data.error || '';
    }
    $('btn-confess-human').onclick = () => sendConfession('human');
    $('btn-confess-ai').onclick = () => sendConfession('ai');
  </script>
</body>
</html>
`
