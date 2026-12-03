# Start in 10 minutes

1. `git clone <repo> && cd dernier-croissant && npm install`
2. `git checkout -b team/salle-N` (N = 1, 2 or 3). Then always: `git pull --rebase`, commit, push.
3. `npm run dev`, open http://localhost:5173/dev/salle/N
4. Play the example: it calls `ctx.complete()`, watch the value go from 0 to 1 in the toolbar (the quiz is off by default).
5. Read `src/rooms/salle-N-*/BRIEF.md` (official text + checklist) and `CLAUDE.md` in the same folder.
6. Build in `Project.tsx` (and `Scene.tsx` for 3D). Use the kit: http://localhost:5173/dev/kit
7. Before each merge: `npm run check` and `npm run check:scope -- salle-N`.
8. Small commits, merge to `main` early and often (not at 6 am).

Links: `/salle/N` the real room · `/?jury=1` every door open · `/plan` the museum without 3D.
Need a package, a core change or a kit part? Ask the lead. Never edit `package.json`, `api`, `src/core`, `src/kit` or `src/museum`.
Never put a key or password in the code: everything in this site is public.
