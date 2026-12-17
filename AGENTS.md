# Invariant: instructions for agents

A static site teaching Striver's A2Z DSA sheet from Sorting onward (412 problems). Plain HTML, CSS and ES modules. No build step, no framework, no backend; progress lives in localStorage.

Live at https://invariant.curiousvolt.com

## "Build the next section"

When the owner says this, do all of it without asking design questions:

1. `node tools/todo.mjs` names the section (one topic) and lists its problems in batches of 8.
2. For each batch: write one file per problem in `site/data/problems/<slug>.js` following `AUTHORING.md`, add each slug to `site/data/written.js`, run `node tools/verify.mjs` until it prints `ALL PASS` (needs Node 20+ and g++), then commit.
3. `node tools/serve.mjs`, open http://127.0.0.1:8766, and for every new problem step the animation to the end, press "Show solution" in the block builder, and fix anything that looks wrong.
4. `git push`.
5. Report what was added and anything you could not check, then ask the owner whether to publish with `npx wrangler deploy`. If their request already said to deploy, publish without asking.

Finish the whole section. If only part of it fits in your session, commit and push the finished batches and say how many are left; the same request will continue from there. If a problem truly cannot be shown with the existing step fields, skip it and name it in your report rather than changing the engine.

## Fixed, do not redesign

Design and page structure are settled: see `docs/DESIGN.md`. Do not edit the engine (`site/js/`, `site/css/`, `site/index.html`) to add a problem. Never edit `site/data/sheet.js`.

The step fields already cover rows, extra rows (`trays`), grids, call stacks, and nodes with edges (`graph`).

## Writing

Plain English, only facts you are certain of, curious rather than exam-like. Do not copy takeUforward's text; explain in your own words and link to their page.

## Map

| Path | What it holds |
| --- | --- |
| `site/css/` | styles: `base.css` holds the variables, then one file per area |
| `site/js/app.js` | routes, home, topic pages |
| `site/js/problem.js` | problem page layout |
| `site/js/player.js` | animation engine |
| `site/js/graph-view.js` | linked lists, trees, graphs |
| `site/js/blocks.js`, `blocks-core.js` | block builder |
| `site/js/breakit.js`, `race.js`, `search.js`, `store.js` | extras and storage |
| `site/data/problems/` | one file per written problem |
| `tools/` | checker, next-section list, local server |
