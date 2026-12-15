# Invariant: instructions for agents

A static site teaching Striver's A2Z DSA sheet from Sorting onward (412 problems). Plain HTML, CSS and ES modules. No build step, no framework, no backend; progress lives in localStorage.

Live at https://invariant.curiousvolt.com

## Your job is usually: write more problems

1. `node tools/todo.mjs 8` lists the next problems to write.
2. For each, follow `AUTHORING.md` exactly and copy the structure of the named examples. One file in `site/data/problems/<slug>.js`, then add the slug to `site/data/written.js`.
3. `node tools/verify.mjs` must print `ALL PASS` (needs Node 20+ and g++).
4. `node tools/serve.mjs`, open http://127.0.0.1:8766, step each new animation to the end.
5. Commit. Deploy only if the owner asked: `npx wrangler deploy`.

## Fixed, do not redesign

Design and page structure are settled: see `docs/DESIGN.md`. Do not edit the engine (`site/js/`, `site/styles.css`, `site/index.html`) to add a problem. Never edit `site/data/sheet.js`.

If a topic cannot be shown with the existing step fields (rows, trays, grid, call stack), **stop and report it** instead of improvising. Linked lists, trees, BSTs, heaps, graphs and tries need new drawing code first.

## Writing

Plain English, only facts you are certain of, curious rather than exam-like. Do not copy takeUforward's text; explain in your own words and link to their page.

## Map

| Path | What it holds |
| --- | --- |
| `site/js/app.js` | routes, home, topic pages |
| `site/js/problem.js` | problem page layout |
| `site/js/player.js` | animation engine |
| `site/js/blocks.js`, `blocks-core.js` | block builder |
| `site/js/breakit.js`, `race.js`, `search.js`, `store.js` | extras and storage |
| `site/data/problems/` | one file per written problem |
| `tools/` | checker, next-problem list, local server |
